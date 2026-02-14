"""
Medallion Architecture Pipeline: Retail Analytics
Layers: Bronze (Raw) -> Silver (Cleaned) -> Gold (Aggregated)
"""

from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window
import sys

def main():
    # 1. Initialize Spark Session 
    # (Your analyzer should flag these configs for optimization)
    spark = SparkSession.builder \
        .appName("MedallionRetailPipeline") \
        .config("spark.sql.shuffle.partitions", "200") \
        .config("spark.sql.adaptive.enabled", "true") \
        .getOrCreate()

    # --- BRONZE LAYER (Ingestion) ---
    # Simulating reading raw data from S3/ADLS/GCS
    print("Step 1: Ingesting Raw Data to Bronze...")
    
    # Raw Sales Data
    raw_sales_data = [
        (101, "USR_1", "PROD_A", 2, 150.0, "2026-02-01 10:00:00"),
        (102, "USR_2", "PROD_B", 1, 300.0, "2026-02-01 11:00:00"),
        (103, "USR_1", "PROD_C", 1, 50.0,  "2026-02-02 09:00:00"),
        (104, "USR_3", "PROD_A", 5, 150.0, "2026-02-02 14:00:00"),
        (105, "USR_2", "PROD_A", 1, 150.0, "2026-02-03 10:30:00"),
        (105, "USR_2", "PROD_A", 1, 150.0, "2026-02-03 10:30:00") # Intentional Duplicate
    ]
    
    sales_columns = ["order_id", "user_id", "prod_id", "qty", "unit_price", "timestamp"]
    bronze_sales_df = spark.createDataFrame(raw_sales_data, sales_columns)

    # --- SILVER LAYER (Cleaning & Enrichment) ---
    print("Step 2: Refining Data to Silver...")

    # A. Deduplication (Key transformation for Silver)
    silver_sales_df = bronze_sales_df.dropDuplicates(["order_id"])

    # B. Schema Enforcement & Column Cleanup
    silver_sales_df = silver_sales_df \
        .withColumn("total_price", F.col("qty") * F.col("unit_price")) \
        .withColumn("timestamp", F.to_timestamp("timestamp")) \
        .withColumn("sale_date", F.to_date("timestamp")) \
        .filter(F.col("total_price") > 0)

    # C. Enrichment (Joining with a lookup table)
    # Your analyzer should suggest 'broadcast' if the user table is small
    user_data = [("USR_1", "New York"), ("USR_2", "Indore"), ("USR_3", "London")]
    user_df = spark.createDataFrame(user_data, ["user_id", "city"])

    silver_enriched_df = silver_sales_df.join(user_df, "user_id", "left")

    # --- GOLD LAYER (Business Intelligence) ---
    print("Step 3: Creating Business Aggregates for Gold...")

    # A. Window Function: Rank users by their total spending
    window_spec = Window.partitionBy("city").orderBy(F.col("total_spending").desc())
    
    city_spending_df = silver_enriched_df.groupBy("user_id", "city") \
        .agg(F.sum("total_price").alias("total_spending")) \
        .withColumn("rank_in_city", F.rank().over(window_spec))

    # B. High-level KPI: Daily Sales across Regions
    gold_kpi_df = silver_enriched_df.groupBy("sale_date", "city") \
        .agg(
            F.sum("total_price").alias("daily_revenue"),
            F.count("order_id").alias("transaction_count"),
            F.avg("total_price").alias("avg_order_value")
        ) \
        .orderBy("sale_date")

    # --- FINAL OUTPUTS ---
    print("Pipeline Complete. Sample Gold Output:")
    gold_kpi_df.show()

    # Simulating Write (Analyzer will look for format/path)
    # gold_kpi_df.write.mode("overwrite").parquet("s3://analytics-bucket/gold/daily_kpis/")

if __name__ == "__main__":
    main()