#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Генератор WebP-превью STEP/STP для библиотеки ГосНИИхиманалит.

Linux, Python 3.10+; зависимости: cadquery-ocp, numpy, Pillow.
OpenCascade читает реальную геометрию, CPU z-buffer отрисовывает изометрию.
X11, OpenGL-контекст, браузер и внешний сервис для рендера не требуются.
"""
import argparse
import json
import math
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
from urllib.parse import unquote, urlsplit

PROJECT = Path('/home/hima/gosniihimanalit')
RENDER_VERSION = 1
IMAGE_WIDTH, IMAGE_HEIGHT = 960, 640
SCALE = 1.25
ALLOWED_TYPES = {'.stp', '.step'}
TIMEOUT = 600


def source_for(models, url):
    try:
        parsed = urlsplit(str(url or ''))
        if parsed.netloc and parsed.hostname not in (
            'himanalit.ru', 'www.himanalit.ru', 'vps.himanalitdev.ru'
        ):
            return None
        if not parsed.path.startswith('/models/'):
            return None
        name = unquote(parsed.path[len('/models/'):])
        if not name or Path(name).name != name or '\\' in name:
            return None
        p = models / name
        if p.suffix.lower() not in ALLOWED_TYPES or p.is_symlink() or not p.is_file():
            return None
        return p
    except (ValueError, OSError):
        return None


def write_json_atomic(path, data):
    fd, name = tempfile.mkstemp(prefix='.preview-state-', dir=path.parent)
    temp = Path(name)
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def check_image(path):
    try:
        from PIL import Image
        with Image.open(path) as image:
            if image.format != 'WEBP' or image.size != (IMAGE_WIDTH, IMAGE_HEIGHT):
                return False
            image.verify()
        return True
    except Exception:
        return False


def generate_all(project, ids=None, force=False, dry_run=False, timeout=TIMEOUT):
    import fcntl

    models = project / 'public/models'
    database = project / 'data/database.sqlite'
    if not models.is_dir() or not database.is_file():
        raise RuntimeError(f'Не найден каталог моделей или база SQLite: {project}')
    if os.geteuid() == 0:
        raise RuntimeError('Запускайте под пользователем hima, не под root.')

    cache_path = project / 'data/.model-preview-cache.json'
    lock_path = project / 'data/.model-preview.lock'
    with lock_path.open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print('Другой процесс уже создаёт превью. Выходим.')
            return 0
        try:
            cache = json.loads(cache_path.read_text(encoding='utf-8'))
            if not isinstance(cache, dict):
                cache = {}
        except (OSError, ValueError):
            cache = {}

        with sqlite3.connect(database.as_uri() + '?mode=ro', uri=True) as conn:
            conn.row_factory = sqlite3.Row
            rows = conn.execute('SELECT id, name, file_url FROM models_3d ORDER BY id').fetchall()

        if ids:
            allowed = set(ids)
            rows = [r for r in rows if r['id'] in allowed]
            if allowed - {r['id'] for r in rows}:
                raise RuntimeError('Некоторые указанные ID отсутствуют в библиотеке.')

        jobs = []
        skipped = 0
        failed = 0
        for row in rows:
            model_id = int(row['id'])
            src = source_for(models, row['file_url'])
            if src is None:
                print(f'ПРОПУСК ID {model_id}: нет локального STEP/STP — {row["name"]}')
                skipped += 1
                continue
            stat = src.stat()
            fingerprint = {
                'version': RENDER_VERSION, 'filename': src.name,
                'size': stat.st_size, 'mtime_ns': stat.st_mtime_ns
            }
            dest = models / f'preview-{model_id}.webp'
            if (not force and cache.get(str(model_id)) == fingerprint
                    and dest.is_file() and check_image(dest)):
                skipped += 1
                continue
            jobs.append((model_id, row['name'], src, dest, fingerprint))

        print(f'Моделей: {len(rows)}. Нужно отрисовать: {len(jobs)}. Пропущено: {skipped}.', flush=True)
        for n, (model_id, name, src, dest, fingerprint) in enumerate(jobs, 1):
            print(f'[{n}/{len(jobs)}] ID {model_id}: {name} ({fingerprint["size"]/1024**2:.1f} МБ)', flush=True)
            if dry_run:
                continue
            # Один отдельный процесс на файл: память OpenCascade освобождается
            # после каждого устройства, ошибка одного файла не останавливает все.
            env = dict(os.environ)
            for key in ('OPENBLAS_NUM_THREADS', 'OMP_NUM_THREADS', 'MKL_NUM_THREADS'):
                env[key] = '1'
            try:
                result = subprocess.run(
                    [sys.executable, str(Path(__file__).resolve()),
                     '--worker', str(src), str(dest)],
                    env=env, timeout=timeout
                )
                if result.returncode or not check_image(dest):
                    raise RuntimeError(f'ошибка генератора (код {result.returncode})')
                current = src.stat()
                if current.st_size != fingerprint['size'] or current.st_mtime_ns != fingerprint['mtime_ns']:
                    raise RuntimeError('STEP-файл был изменён во время обработки')
                cache[str(model_id)] = fingerprint
                write_json_atomic(cache_path, cache)
                print(f'  OK: {dest.name} ({dest.stat().st_size/1024:.1f} КБ)', flush=True)
            except (subprocess.TimeoutExpired, OSError, RuntimeError) as error:
                failed += 1
                print(f'  ОШИБКА ID {model_id}: {error}', file=sys.stderr, flush=True)

        print(f'\nГотово: {0 if dry_run else len(jobs)-failed}; ошибок: {failed}; пропущено: {skipped}.')
        if dry_run:
            print('Проверочный режим: новые изображения не создавались.')
        return 1 if failed else 0


def import_shape(source):
    from OCP.STEPControl import STEPControl_Reader
    from OCP.IFSelect import IFSelect_RetDone
    reader = STEPControl_Reader()
    if reader.ReadFile(str(source)) != IFSelect_RetDone:
        raise RuntimeError('OpenCascade не прочитал STEP')
    if reader.TransferRoots() < 1:
        raise RuntimeError('В STEP отсутствуют доступные корневые объекты')
    shape = reader.OneShape()
    if shape.IsNull():
        raise RuntimeError('Геометрия STEP пуста')
    return shape


def shape_bbox(shape):
    from OCP.Bnd import Bnd_Box
    from OCP.BRepBndLib import BRepBndLib
    box = Bnd_Box()
    BRepBndLib.Add_s(shape, box, False)
    if box.IsVoid() or box.IsOpen():
        raise RuntimeError('Не удалось определить габариты модели')
    return box.Get()


def draw_triangles_numpy(points, indices, colors, depth, canvas):
    """CPU z-buffer без графического драйвера; обрабатывает один набор граней."""
    import numpy as np
    H, W = depth.shape
    for k in range(len(indices)):
        a, b, c = points[indices[k]]
        x0 = max(0, int(np.ceil(min(a[0], b[0], c[0]) - .5)))
        x1 = min(W - 1, int(np.floor(max(a[0], b[0], c[0]) - .5)))
        y0 = max(0, int(np.ceil(min(a[1], b[1], c[1]) - .5)))
        y1 = min(H - 1, int(np.floor(max(a[1], b[1], c[1]) - .5)))
        if x1 < x0 or y1 < y0:
            continue
        den = (b[1]-c[1])*(a[0]-c[0]) + (c[0]-b[0])*(a[1]-c[1])
        if abs(den) < 1e-10:
            continue
        xs = np.arange(x0, x1+1, dtype=np.float64)[None, :] + .5
        ys = np.arange(y0, y1+1, dtype=np.float64)[:, None] + .5
        u = ((b[1]-c[1])*(xs-c[0]) + (c[0]-b[0])*(ys-c[1]))/den
        v = ((c[1]-a[1])*(xs-c[0]) + (a[0]-c[0])*(ys-c[1]))/den
        w = 1-u-v
        z = u*a[2] + v*b[2] + w*c[2]
        target = depth[y0:y1+1, x0:x1+1]
        mask = (u >= -1e-7) & (v >= -1e-7) & (w >= -1e-7) & (z > target)
        target[mask] = z[mask]
        canvas[y0:y1+1, x0:x1+1][mask] = colors[k]


def draw_triangles_fast(points, indices, colors, depth, canvas):
    """Тот же z-buffer, когда доступна опциональная JIT-компиляция Numba."""
    H, W = depth.shape
    for k in range(len(indices)):
        a, b, c = points[indices[k,0]], points[indices[k,1]], points[indices[k,2]]
        x0 = max(0, math.ceil(min(a[0], b[0], c[0]) - .5))
        x1 = min(W - 1, math.floor(max(a[0], b[0], c[0]) - .5))
        y0 = max(0, math.ceil(min(a[1], b[1], c[1]) - .5))
        y1 = min(H - 1, math.floor(max(a[1], b[1], c[1]) - .5))
        if x1 < x0 or y1 < y0:
            continue
        den = (b[1]-c[1])*(a[0]-c[0]) + (c[0]-b[0])*(a[1]-c[1])
        if abs(den) < 1e-10:
            continue
        for y in range(y0, y1+1):
            for x in range(x0, x1+1):
                u = ((b[1]-c[1])*(x+.5-c[0]) + (c[0]-b[0])*(y+.5-c[1]))/den
                v = ((c[1]-a[1])*(x+.5-c[0]) + (a[0]-c[0])*(y+.5-c[1]))/den
                w = 1-u-v
                if u >= -1e-7 and v >= -1e-7 and w >= -1e-7:
                    z = u*a[2]+v*b[2]+w*c[2]
                    if z > depth[y,x]:
                        depth[y,x] = z
                        for q in range(4):
                            canvas[y,x,q] = colors[k,q]


def render(source, dest):
    import itertools
    import numpy as np
    from PIL import Image
    from OCP.BRepMesh import BRepMesh_IncrementalMesh
    from OCP.TopExp import TopExp_Explorer
    from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
    from OCP.TopoDS import TopoDS
    from OCP.BRep import BRep_Tool
    from OCP.TopLoc import TopLoc_Location

    rasterize = draw_triangles_numpy
    # Необязательное ускорение: если numba не установлена, используется NumPy.
    try:
        from numba import njit
        rasterize = njit(cache=False)(draw_triangles_fast)
        rasterize(np.zeros((3,3), dtype=np.float64), np.zeros((0,3),dtype=np.int64),
                  np.zeros((0,4),dtype=np.uint8), np.zeros((1,1),dtype=np.float64),
                  np.zeros((1,1,4),dtype=np.uint8))
    except Exception:
        rasterize = draw_triangles_numpy

    print('  Чтение геометрии...', flush=True)
    shape = import_shape(source)
    xmin,ymin,zmin,xmax,ymax,zmax = shape_bbox(shape)
    bounds_min = np.array([xmin,ymin,zmin],dtype=np.float64)
    bounds_max = np.array([xmax,ymax,zmax],dtype=np.float64)
    center = (bounds_min+bounds_max)/2
    diag = float(np.linalg.norm(bounds_max-bounds_min))
    if not np.isfinite(diag) or diag <= 1e-12:
        raise RuntimeError('Некорректные габариты модели')

    # Изометрическая камера; направление глубины к наблюдателю.
    camera = np.array([1.,-1.,1.])
    camera /= np.linalg.norm(camera)
    right = np.cross([0.,0.,1.],camera)
    right /= np.linalg.norm(right)
    up = np.cross(camera,right)
    basis = np.stack([right,up,camera],axis=1)
    corners = np.array(list(itertools.product((xmin,xmax),(ymin,ymax),(zmin,zmax))))
    screen_bounds = (corners-center) @ basis
    sizes = np.ptp(screen_bounds[:,:2],axis=0)
    W,H = round(IMAGE_WIDTH*SCALE),round(IMAGE_HEIGHT*SCALE)
    fit = min((W*.84)/max(sizes[0],1e-12),(H*.84)/max(sizes[1],1e-12))
    # Дефлекция в единицах самой CAD-модели; достаточно для размера превью.
    deflection = max(diag/1800, 1e-6)
    print(f'  Тесселяция (допуск {deflection:.4g})...', flush=True)
    mesh = BRepMesh_IncrementalMesh(shape, deflection, False, .22, False)
    if not mesh.IsDone():
        raise RuntimeError('Не удалось построить полигональную сетку')

    depth = np.full((H,W), -np.inf, dtype=np.float64)
    canvas = np.zeros((H,W,4), dtype=np.uint8)
    base_color = np.array([176,186,188],dtype=np.float64)
    light = camera*.65 + up*.65 - right*.35
    light /= np.linalg.norm(light)
    fill = camera*.8 + right*.6
    fill /= np.linalg.norm(fill)
    explorer = TopExp_Explorer(shape, TopAbs_FACE)
    faces = triangles = 0

    print('  Отрисовка...', flush=True)
    while explorer.More():
        face = TopoDS.Face_s(explorer.Current())
        location = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(face,location)
        if tri is not None and tri.NbTriangles() > 0 and tri.NbNodes() > 0:
            transform = location.Transformation()
            vertices = np.empty((tri.NbNodes(),3),dtype=np.float64)
            for i in range(tri.NbNodes()):
                node = tri.Node(i+1).Transformed(transform)
                vertices[i] = node.X(),node.Y(),node.Z()
            indices = np.empty((tri.NbTriangles(),3),dtype=np.int64)
            reversed_face = face.Orientation() == TopAbs_REVERSED
            for i in range(tri.NbTriangles()):
                a,b,c = tri.Triangle(i+1).Get()
                indices[i] = (a-1,c-1,b-1) if reversed_face else (a-1,b-1,c-1)

            coordinates = (vertices-center) @ basis
            points = coordinates.copy()
            points[:,0] = points[:,0]*fit+W/2
            points[:,1] = -points[:,1]*fit+H/2
            # Нормали в мировых координатах для нейтрального CAD-освещения.
            p = vertices[indices]
            normals = np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0])
            lengths = np.linalg.norm(normals,axis=1)
            normals /= np.maximum(lengths[:,None],1e-30)
            # Двухсторонняя подсветка полезна для незамкнутых оболочек.
            away = (normals @ camera) < 0
            normals[away] *= -1
            lit = .48 + .50*np.maximum(normals @ light,0) + .16*np.maximum(normals @ fill,0)
            colors = np.empty((len(indices),4),dtype=np.uint8)
            colors[:,:3] = np.clip(base_color[None,:]*lit[:,None],0,255).astype(np.uint8)
            colors[:,3] = 255
            rasterize(points,indices,colors,depth,canvas)
            faces += 1
            triangles += len(indices)
            if faces % 5000 == 0:
                print(f'  Граней: {faces:,}; треугольников: {triangles:,}',flush=True)
        explorer.Next()

    if not triangles or not np.any(canvas[:,:,3]):
        raise RuntimeError('Модель не содержит видимых треугольников')
    image = Image.fromarray(canvas,mode='RGBA')
    bbox = image.getbbox()
    if bbox is None:
        raise RuntimeError('Пустой результат отрисовки')
    model = image.crop(bbox)
    model.thumbnail((round(IMAGE_WIDTH*.90),round(IMAGE_HEIGHT*.88)),Image.Resampling.LANCZOS)
    output = Image.new('RGBA',(IMAGE_WIDTH,IMAGE_HEIGHT),(0,0,0,0))
    output.alpha_composite(model,((IMAGE_WIDTH-model.width)//2,(IMAGE_HEIGHT-model.height)//2))

    # Публикуем готовое изображение атомарной заменой.
    fd,tmpname = tempfile.mkstemp(prefix='.preview-',suffix='.webp',dir=dest.parent)
    os.close(fd)
    tmp = Path(tmpname)
    try:
        output.save(tmp,'WEBP',quality=86,method=5)
        if not check_image(tmp):
            raise RuntimeError('Не прошла проверка WebP')
        os.chmod(tmp,0o644)
        os.replace(tmp,dest)
    finally:
        tmp.unlink(missing_ok=True)
    print(f'  Граней: {faces:,}; треугольников: {triangles:,}',flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project',type=Path,default=PROJECT)
    parser.add_argument('--only',type=int,action='append',help='ID одной модели; можно повторять')
    parser.add_argument('--force',action='store_true',help='Пересоздать существующие превью')
    parser.add_argument('--dry-run',action='store_true',help='Показать список без отрисовки')
    parser.add_argument('--timeout',type=int,default=TIMEOUT,help='Секунд на одну модель')
    parser.add_argument('--worker',nargs=2,metavar=('STEP','WEBP'),help=argparse.SUPPRESS)
    args = parser.parse_args()
    if args.worker:
        render(Path(args.worker[0]),Path(args.worker[1]))
        return 0
    return generate_all(args.project.resolve(),args.only,args.force,args.dry_run,args.timeout)


if __name__ == '__main__':
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print('\nОстановлено пользователем.')
        sys.exit(130)
    except Exception as exc:
        print(f'ОШИБКА: {exc}',file=sys.stderr)
        sys.exit(1)
