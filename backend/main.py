
import io

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from PIL import Image, ImageStat, UnidentifiedImageError

from database import Base, engine, get_db
from models import Farm
from optimizer import optimize_crops

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AgriOptimize AI",
    description="AI-Based Crop and Agricultural Resource Optimization System",
    version="1.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class FarmInput(BaseModel):
    farmer_name: str = "Farmer"
    land_area: float = Field(gt=0)
    water_available: float = Field(ge=0)
    fertilizer_available: float = Field(ge=0)
    budget: float = Field(ge=0)
    nitrogen: float = Field(ge=0)
    phosphorus: float = Field(ge=0)
    potassium: float = Field(ge=0)
    soil_ph: float = Field(ge=0, le=14)
    temperature: float
    humidity: float = Field(ge=0, le=100)
    rainfall: float = Field(ge=0)


@app.get("/")
def home():
    return {
        "message": "AgriOptimize AI Backend is running!",
        "status": "success"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/analyze")
def analyze_farm(data: FarmInput, db: Session = Depends(get_db)):
    try:
        farm = Farm(**data.model_dump())
        db.add(farm)
        db.commit()
        db.refresh(farm)

        result = optimize_crops(
            land_area=data.land_area,
            water_available=data.water_available,
            fertilizer_available=data.fertilizer_available,
            budget=data.budget,
            soil_ph=data.soil_ph,
            temperature=data.temperature,
            rainfall=data.rainfall,
            nitrogen=data.nitrogen,
            phosphorus=data.phosphorus,
            potassium=data.potassium
        )

        return {
            "message": "Farm analysis completed successfully",
            "farm_id": farm.id,
            "farmer_name": data.farmer_name,
            **result
        }

    except Exception as error:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(error))


@app.post("/analyze-image")
async def analyze_farm_image(
    file: UploadFile = File(...)
):
    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Please upload a JPG, PNG or WEBP image."
        )

    try:
        image_bytes = await file.read(10 * 1024 * 1024 + 1)

        if len(image_bytes) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="Image size must be 10 MB or less."
            )

        if not image_bytes:
            raise HTTPException(
                status_code=400,
                detail="The uploaded image is empty."
            )

        image = Image.open(io.BytesIO(image_bytes))
        image.verify()

        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        original_width, original_height = image.size

        if original_width < 50 or original_height < 50:
            raise HTTPException(
                status_code=400,
                detail="Image resolution is too small for analysis."
            )

        # Resize for faster basic visual analysis
        image.thumbnail((256, 256))

        pixels = list(image.getdata())
        total_pixels = len(pixels)

        green_pixels = 0

        for red, green, blue in pixels:
            if (
                green > 50
                and green > red * 1.10
                and green > blue * 1.05
            ):
                green_pixels += 1

        green_percentage = round(
            (green_pixels / total_pixels) * 100, 2
        )

        brightness = round(
            ImageStat.Stat(image).mean[0] * 0.299
            + ImageStat.Stat(image).mean[1] * 0.587
            + ImageStat.Stat(image).mean[2] * 0.114,
            2
        )

        if green_percentage >= 60:
            vegetation_observation = (
                "High visible green-pixel coverage in this image."
            )
        elif green_percentage >= 30:
            vegetation_observation = (
                "Moderate visible green-pixel coverage in this image."
            )
        else:
            vegetation_observation = (
                "Low visible green-pixel coverage in this image."
            )

        if brightness < 60:
            image_observation = "Image appears relatively dark."
        elif brightness > 210:
            image_observation = "Image appears relatively bright."
        else:
            image_observation = "Image brightness is within a moderate range."

        return {
            "status": "success",
            "message": "Image analysis completed.",
            "filename": file.filename,
            "image_dimensions": {
                "width": original_width,
                "height": original_height
            },
            "green_coverage_percentage": green_percentage,
            "average_brightness": brightness,
            "observations": [
                vegetation_observation,
                image_observation
            ],
            "limitations": (
                "This is a basic colour-based image assessment. "
                "It does not measure NDVI, diagnose crop diseases, "
                "or confirm actual plant health."
            )
        }

    except HTTPException:
        raise

    except UnidentifiedImageError:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid image."
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Image analysis failed: {str(error)}"
        )

    finally:
        await file.close()


@app.get("/farms")
def get_farms(db: Session = Depends(get_db)):
    return db.query(Farm).order_by(Farm.id.desc()).all()
