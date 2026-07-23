import cloudinary
import cloudinary.uploader
from typing import Optional
from app.config import settings


def configure_cloudinary():
    """Configure Cloudinary with app settings."""
    cloudinary.config(
        cloud_name=settings.cloudinary_cloud_name,
        api_key=settings.cloudinary_api_key,
        api_secret=settings.cloudinary_api_secret,
        secure=True,
    )


def upload_image(file_path: str, public_id: Optional[str] = None) -> dict:
    """Upload an image to Cloudinary."""
    configure_cloudinary()
    result = cloudinary.uploader.upload(
        file_path,
        public_id=public_id,
        folder="al-noor-perfumes",
        allowed_formats=["jpg", "jpeg", "png", "webp"],
        max_file_size=5 * 1024 * 1024,  # 5MB
    )
    return result


def delete_image(public_id: str) -> dict:
    """Delete an image from Cloudinary."""
    configure_cloudinary()
    return cloudinary.uploader.destroy(public_id)


def get_image_url(public_id: str, width: int = 400, height: int = 400) -> str:
    """Get a transformed image URL from Cloudinary."""
    configure_cloudinary()
    return cloudinary.CloudinaryImage(public_id).build_url(
        width=width,
        height=height,
        crop="fill",
        quality="auto",
        fetch_format="auto",
    )
