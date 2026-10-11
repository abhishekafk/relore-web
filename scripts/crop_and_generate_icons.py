import os
import base64
from io import BytesIO
import cv2
import numpy as np
from PIL import Image, ImageFilter
from collections import deque

source_path = r'c:\relore-v2\Textured Yellow Folder Collage.png'
if not os.path.exists(source_path):
    source_path = r'c:\relore-main\relore-v2\Textured Yellow Folder Collage.png'

public_dir = r'c:\relore-v2\relore-web\public'
if not os.path.exists(public_dir):
    public_dir = r'c:\relore-main\relore-web\public'

print(f"Loading source image from: {source_path}")
img = Image.open(source_path).convert('RGB')
arr = np.array(img)
h, w, _ = arr.shape

gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
diff = np.max(arr, axis=2).astype(np.int32) - np.min(arr, axis=2).astype(np.int32)

# 1. Flood fill from image boundaries to segment the neutral gray checkerboard background
visited = np.zeros((h, w), dtype=bool)
q = deque()

for x in range(w):
    if not visited[0, x]:
        visited[0, x] = True
        q.append((0, x))
    if not visited[h-1, x]:
        visited[h-1, x] = True
        q.append((h-1, x))

for y in range(h):
    if not visited[y, 0]:
        visited[y, 0] = True
        q.append((y, 0))
    if not visited[y, w-1]:
        visited[y, w-1] = True
        q.append((y, w-1))

while q:
    y, x = q.popleft()
    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        ny, nx = y + dy, x + dx
        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
            # Step into pixel if it is neutral gray checkerboard (gray >= 75 and diff < 12)
            if gray[ny, nx] >= 75 and diff[ny, nx] < 12:
                visited[ny, nx] = True
                q.append((ny, nx))

# visited is the outside background
bg_mask = visited
fg_mask = ~bg_mask

# 2. Smooth the alpha mask edge for high-quality subpixel anti-aliasing
alpha_raw = fg_mask.astype(np.uint8) * 255
alpha_img = Image.fromarray(alpha_raw).filter(ImageFilter.GaussianBlur(radius=0.9))

master_rgba = Image.fromarray(arr).convert('RGBA')
master_rgba.putalpha(alpha_img)

# 3. Find bounding box of foreground
ys, xs = np.where(fg_mask)
x_min, x_max = xs.min(), xs.max()
y_min, y_max = ys.min(), ys.max()
fg_w = x_max - x_min + 1
fg_h = y_max - y_min + 1
print(f"Foreground bounding box: x=[{x_min}, {x_max}], y=[{y_min}, {y_max}] (w={fg_w}, h={fg_h})")

# Crop tight to the folder with a clean 16px safety margin
margin = 16
crop_x1 = max(0, x_min - margin)
crop_y1 = max(0, y_min - margin)
crop_x2 = min(w, x_max + margin)
crop_y2 = min(h, y_max + margin)

tight_crop = master_rgba.crop((crop_x1, crop_y1, crop_x2, crop_y2))
tw, th = tight_crop.size

# Place into a perfect square transparent canvas centered
square_size = max(tw, th) + 24
square_canvas = Image.new('RGBA', (square_size, square_size), (0, 0, 0, 0))
offset_x = (square_size - tw) // 2
offset_y = (square_size - th) // 2
square_canvas.paste(tight_crop, (offset_x, offset_y), tight_crop)

print(f"Final square icon canvas size: {square_size}x{square_size}")

# Save master cropped folder icon
master_dest = os.path.join(public_dir, 'cozy-folder-icon.png')
square_canvas.save(master_dest, 'PNG')
print(f"Saved master icon -> {master_dest}")

# 4. Generate standard PWA icons (transparent background)
pwa_512 = square_canvas.resize((512, 512), Image.Resampling.LANCZOS)
pwa_512.save(os.path.join(public_dir, 'pwa-512.png'), 'PNG')
print("Generated pwa-512.png")

pwa_192 = square_canvas.resize((192, 192), Image.Resampling.LANCZOS)
pwa_192.save(os.path.join(public_dir, 'pwa-192.png'), 'PNG')
print("Generated pwa-192.png")

# 5. Generate maskable PWA icon (512x512 with safe zone circle 80% = 410px)
# Background warm cream #FAF7EE
bg_color = (254, 250, 237, 255)
maskable_img = Image.new('RGBA', (512, 512), bg_color)
# Size 380x380 fits perfectly inside 410px safe zone
maskable_art = square_canvas.resize((380, 380), Image.Resampling.LANCZOS)
m_offset = ((512 - 380) // 2, (512 - 380) // 2)
maskable_img.paste(maskable_art, m_offset, maskable_art)
maskable_rgb = maskable_img.convert('RGB')
maskable_rgb.save(os.path.join(public_dir, 'maskable-512.png'), 'PNG')
print("Generated maskable-512.png")

# 6. Generate apple-touch-icon (180x180, solid cream background)
apple_img = Image.new('RGBA', (180, 180), bg_color)
apple_art = square_canvas.resize((160, 160), Image.Resampling.LANCZOS)
a_offset = ((180 - 160) // 2, (180 - 160) // 2)
apple_img.paste(apple_art, a_offset, apple_art)
apple_rgb = apple_img.convert('RGB')
apple_rgb.save(os.path.join(public_dir, 'apple-touch-icon.png'), 'PNG')
print("Generated apple-touch-icon.png")

# 7. Generate Favicon PNGs (48x48, 32x32, 16x16)
fav_48 = square_canvas.resize((48, 48), Image.Resampling.LANCZOS)
fav_48.save(os.path.join(public_dir, 'favicon-48x48.png'), 'PNG')

fav_32 = square_canvas.resize((32, 32), Image.Resampling.LANCZOS)
fav_32.save(os.path.join(public_dir, 'favicon-32x32.png'), 'PNG')

fav_16 = square_canvas.resize((16, 16), Image.Resampling.LANCZOS)
fav_16.save(os.path.join(public_dir, 'favicon-16x16.png'), 'PNG')
print("Generated favicon PNGs (16, 32, 48)")

# 8. Generate multi-resolution favicon.ico (16, 32, 48)
square_canvas.save(
    os.path.join(public_dir, 'favicon.ico'),
    format='ICO',
    sizes=[(16, 16), (32, 32), (48, 48)]
)
print("Generated favicon.ico")

# 9. Generate favicon.svg with embedded high-res PNG data URL
bio = BytesIO()
pwa_192.save(bio, format='PNG')
b64_png = base64.b64encode(bio.getvalue()).decode('utf-8')
svg_content = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <image href="data:image/png;base64,{b64_png}" width="64" height="64" preserveAspectRatio="xMidYMid meet" />
</svg>
"""
with open(os.path.join(public_dir, 'favicon.svg'), 'w', encoding='utf-8') as f:
    f.write(svg_content)
print("Generated favicon.svg")
print("ALL ASSETS GENERATED SUCCESSFULLY!")
