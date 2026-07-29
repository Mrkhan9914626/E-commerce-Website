"""
Upload static images to Cloudinary - standalone version.
"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.storage import configure_cloudinary, upload_image

configure_cloudinary()
print("Cloudinary configured", flush=True)

base = os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "public")

images = [
    (os.path.join(base, "logo.png"), "logo", "Logo"),
    (os.path.join(base, "hero-bg.jpeg"), "hero-bg", "Hero Background"),
    (os.path.join(base, "combined_pic.png"), "combined-pic", "Combined Picture"),
]

for filepath, public_id, name in images:
    if not os.path.exists(filepath):
        print(f"MISSING: {name} at {filepath}", flush=True)
        continue
    print(f"Uploading {name}...", flush=True)
    result = upload_image(filepath, public_id=public_id)
    url = result.get("url", "NO URL")
    pid = result.get("public_id", "NO ID")
    print(f"  URL: {url}", flush=True)
    print(f"  Public ID: {pid}", flush=True)

print("DONE", flush=True)
