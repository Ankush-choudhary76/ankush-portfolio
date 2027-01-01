from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent
with ZipFile(root / 'dist' / 'Ankush-Portfolio.zip','w', ZIP_DEFLATED) as bundle:
    for p in ['README.md','package_source.py','package.json','build.mjs','dev.mjs','test.mjs','server','public']:
        item=root/p
        for f in sorted(item.rglob('*')) if item.is_dir() else [item]:
            if f.is_file() and not f.name.startswith('.') and f.suffix in ['.webp','.css','.html','.woff','.txt','.svg','.js','.pdf','.json','.md','.mjs','.py']:
                bundle.write(f,'Ankush-Portfolio/'+str(f.relative_to(root)))
