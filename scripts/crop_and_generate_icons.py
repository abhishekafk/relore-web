import base64
from io import BytesIO
import numpy as np
from PIL import Image, ImageFilter
from collections import deque
import os

source_path = r'c:\relore-main\relore-v2\Cozy Curated Folder Icon.png'
public_dir = r'c:\relore-main\relore-web\public'

# 1. Load source image
img = Image.open(source_path).convert('RGB')
arr = np.array(img)
h, w, _ = arr.shape

# 2. Flood fill outer background stopping at the dark border
visited = np.zeros((h, w), dtype=bool)
q = deque()
for x in range(w):
    q.append((0, x))
    q.append((h-1, x))
    visited[0, x] = True
    visited[h-1, x] = True
for y in range(h):
    q.append((y, 0))
    q.append((y, w-1))
    visited[y, 0] = True
    visited[y, w-1] = True

gray = arr.mean(axis=2)

while q:
    y, x = q.popleft()
    for dy, dx in [(-1,0), (1,0), (0,-1), (0,1)]:
        ny, nx = y + dy, x + dx
        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
            # Stroke threshold: dark outline has gray < 115
            if gray[ny, nx] > 115:
                visited[ny, nx] = True
                q.append((ny, nx))

# Create smooth antialiased alpha mask
alpha = (~visited).astype(np.uint8) * 255
alpha_img = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(radius=1.2))

# Master RGBA
master_rgba = Image.fromarray(arr).convert('RGBA')
master_rgba.putalpha(alpha_img)

# Crop to the squircle bounding box with symmetric margin
# Bbox of dark outline was x=[159, 1093], y=[162, 1093]
# Center is x=626, y=627.5
# Size 944x944 leaves ~4.5px margin on sides, ~6px on top/bottom
crop_box = (154, 155, 1098, 1099)
squircle_cropped = master_rgba.crop(crop_box)
print(f'Cropped squircle size: {squircle_cropped.size}')

# Save master cropped icon
squircle_cropped.save(os.path.join(public_dir, 'cozy-folder-icon.png'))

# 3. Generate standard PWA icons (transparent corners)
pwa_512 = squircle_cropped.resize((512, 512), Image.Resampling.LANCZOS)
pwa_512.save(os.path.join(public_dir, 'pwa-512.png'), 'PNG')
print('Generated pwa-512.png')

pwa_192 = squircle_cropped.resize((192, 192), Image.Resampling.LANCZOS)
pwa_192.save(os.path.join(public_dir, 'pwa-192.png'), 'PNG')
print('Generated pwa-192.png')

# 4. Generate maskable PWA icon (512x512 with safe zone circle 80% = 410px)
# Background warm cream #FAF7EE
bg_color = (254, 250, 237, 255)
maskable_img = Image.new('RGBA', (512, 512), bg_color)
# Size 334x334 ensures max corner radius is ~202px <= 205px
maskable_art = squircle_cropped.resize((334, 334), Image.Resampling.LANCZOS)
m_offset = ((512 - 334) // 2, (512 - 334) // 2)
maskable_img.paste(maskable_art, m_offset, maskable_art)
maskable_rgb = maskable_img.convert('RGB')
maskable_rgb.save(os.path.join(public_dir, 'maskable-512.png'), 'PNG')
print('Generated maskable-512.png')

# 5. Generate apple-touch-icon (180x180, solid cream background, comfortably framed)
apple_img = Image.new('RGBA', (180, 180), bg_color)
apple_art = squircle_cropped.resize((164, 164), Image.Resampling.LANCZOS)
a_offset = ((180 - 164) // 2, (180 - 164) // 2)
apple_img.paste(apple_art, a_offset, apple_art)
apple_rgb = apple_img.convert('RGB')
apple_rgb.save(os.path.join(public_dir, 'apple-touch-icon.png'), 'PNG')
print('Generated apple-touch-icon.png')

# 6. Generate Favicon PNGs
fav_48 = squircle_cropped.resize((48, 48), Image.Resampling.LANCZOS)
fav_48.save(os.path.join(public_dir, 'favicon-48x48.png'), 'PNG')

fav_32 = squircle_cropped.resize((32, 32), Image.Resampling.LANCZOS)
fav_32.save(os.path.join(public_dir, 'favicon-32x32.png'), 'PNG')

fav_16 = squircle_cropped.resize((16, 16), Image.Resampling.LANCZOS)
fav_16.save(os.path.join(public_dir, 'favicon-16x16.png'), 'PNG')
print('Generated favicon PNGs (16, 32, 48)')

# 7. Generate multi-resolution favicon.ico (16, 32, 48)
squircle_cropped.save(
    os.path.join(public_dir, 'favicon.ico'),
    format='ICO',
    sizes=[(16, 16), (32, 32), (48, 48)]
)
print('Generated favicon.ico')

# 8. Generate favicon.svg with embedded high-res PNG data URL
bio = BytesIO()
pwa_192.save(bio, format='PNG')
b64_png = base64.b64encode(bio.getvalue()).decode('utf-8')
svg_content = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <image href="data:image/png;base64,{b64_png}" width="64" height="64" preserveAspectRatio="xMidYMid meet" />
</svg>
"""
with open(os.path.join(public_dir, 'favicon.svg'), 'w', encoding='utf-8') as f:
    f.write(svg_content)
print('Generated favicon.svg')
