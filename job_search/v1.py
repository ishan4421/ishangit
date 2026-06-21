from fastapi import FastAPI, Form, UploadFile, File
from typing import Optional, List, Dict, Any
from datetime import datetime, date
import shutil
import os
import psycopg2
from psycopg2.extras import RealDictCursor
from pydantic import BaseModel
import json

local = False

app = FastAPI()

UPLOAD_DIR = "uploaded_images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

if local:
    DB_CONFIG = {
        "host": "localhost",
        "port": 5432,
        "dbname": "postgres",
        "user": "postgres",
        "password": "postgres"   # <-- replace with your actual password
    }
else:
    DB_CONFIG = {
        "host": "34.132.5.238",
        "port": 5432,
        "dbname": "postgres",
        "user": "postgres",
        "password": "postgres" 
    }
def get_connection():
    return psycopg2.connect(**DB_CONFIG)


@app.post("/check-company-year")
async def check_company_year(
    company_name: str = Form(...),
    company_year: int = Form(...),
    company_address: str = Form(...),
    company_image: Optional[UploadFile] = File(None)
):
    current_year = datetime.now().year

    image_saved_path = None
    if company_image:
        if company_image.content_type != "image/png":
            return {"status": "failed", "message": "Only PNG images are allowed"}

        file_path = os.path.join(UPLOAD_DIR, company_image.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(company_image.file, buffer)
        image_saved_path = file_path

    # Save the 3 fields to Postgres regardless of pass/fail
    try:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO job_search.companies (company_name, company_year, company_address)
            VALUES (%s, %s, %s)
            """,
            (company_name, company_year, company_address)
        )
        conn.commit()
        cur.close()
        conn.close()
    except Exception as e:
        return {"status": "error", "message": f"Database error: {str(e)}"}

    if company_year < current_year:
        return {
            "status": "success",
            "message": f"company_year ({company_year}) is less than current year ({current_year})",
            "image_saved_as": image_saved_path
        }
    else:
        return {
            "status": "failed",
            "message": f"company_year ({company_year}) is not less than current year ({current_year})",
            "image_saved_as": image_saved_path
        }
#api for list of categories from job_search.job_categories table
@app.get("/categories")
async def get_categories():
    conn = get_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute(
            "SELECT job_category_id, job_category_name FROM job_search.job_categories ORDER BY job_category_id"
        )
        categories = cur.fetchall()
        return categories
    finally:
        cur.close()
        conn.close()


#api for list of subcategories from job_search.job_sub_categories table
@app.get("/subcategories")
async def get_subcategories():
    conn = get_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute(
            "SELECT job_sub_category_id, job_category_id, job_sub_category_name FROM job_search.job_sub_categories ORDER BY job_sub_category_id"
        )
        subcategories = cur.fetchall()
        return subcategories
    finally:
        cur.close()
        conn.close()


class JobCreate(BaseModel):
    # 1. Job Basics
    job_title: str
    job_category_id: Optional[int] = None
    job_sub_category_id: Optional[str] = None
    job_type: Optional[str] = None
    work_mode: Optional[str] = None
    number_of_openings: Optional[int] = 1

    # 2. Location
    country: Optional[str] = None
    state: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None

    # 3. Experience & Education
    min_experience: Optional[float] = None
    max_experience: Optional[float] = None
    education_qualification: Optional[str] = None
    required_skills: Optional[List[str]] = None
    certifications: Optional[List[str]] = None

    # 4. Compensation
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    currency: Optional[str] = 'INR'
    pay_type: Optional[str] = None
    show_salary_publicly: Optional[bool] = True
    other_benefits: Optional[str] = None

    # 5. Job Description
    summary: Optional[str] = None
    responsibilities: Optional[str] = None
    requirements: Optional[str] = None
    nice_to_have: Optional[str] = None

    # 6. Company Info
    company_name: Optional[str] = None
    company_logo_url: Optional[str] = None
    about_company: Optional[str] = None

    # 7. Application Settings
    application_deadline: Optional[date] = None
    how_to_apply: Optional[str] = None
    apply_link_or_email: Optional[str] = None
    screening_questions: Optional[List[Dict[str, Any]]] = None

    # 8. Status / Meta
    job_status: Optional[str] = 'Active'
    posted_by: Optional[int] = None


@app.post("/jobs")
async def create_job(job: JobCreate):
    conn = get_connection()
    cur = conn.cursor()
    try:
        cur.execute(
            """
            INSERT INTO job_search.jobs (
                job_title, job_category_id, job_sub_category_id, job_type, work_mode, number_of_openings,
                country, state, city, address,
                min_experience, max_experience, education_qualification, required_skills, certifications,
                salary_min, salary_max, currency, pay_type, show_salary_publicly, other_benefits,
                summary, responsibilities, requirements, nice_to_have,
                company_name, company_logo_url, about_company,
                application_deadline, how_to_apply, apply_link_or_email, screening_questions,
                job_status, posted_by
            ) VALUES (
                %s, %s, %s, %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s, %s, %s, %s,
                %s, %s, %s, %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s
            )
            RETURNING job_id
            """,
            (
                job.job_title, job.job_category_id, job.job_sub_category_id, job.job_type, job.work_mode, job.number_of_openings,
                job.country, job.state, job.city, job.address,
                job.min_experience, job.max_experience, job.education_qualification, job.required_skills, job.certifications,
                job.salary_min, job.salary_max, job.currency, job.pay_type, job.show_salary_publicly, job.other_benefits,
                job.summary, job.responsibilities, job.requirements, job.nice_to_have,
                job.company_name, job.company_logo_url, job.about_company,
                job.application_deadline, job.how_to_apply, job.apply_link_or_email,
                json.dumps(job.screening_questions) if job.screening_questions is not None else None,
                job.job_status, job.posted_by,
            )
        )
        new_id = cur.fetchone()[0]
        conn.commit()
        return {"job_id": new_id, "message": "Job posted successfully"}
    except Exception as e:
        conn.rollback()
        raise
    finally:
        cur.close()
        conn.close()