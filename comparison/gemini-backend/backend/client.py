import requests
import json
import os

def upload_and_analyze(file_path):
    # 1. Configuration
    api_url = "http://127.0.0.1:8000/api/chat/" # Ensure this matches your Django URL
    
    # 2. Check if file exists and read it
    if not os.path.exists(file_path):
        print(f"Error: {file_path} not found!")
        return

    with open(file_path, "r") as f:
        script_content = f.read()

    # 3. Prepare the JSON payload
    payload = {
        "prompt": {
            "question": "Which cloud resource (EMR, Glue, or Databricks) is best for this script and how can I optimize the code?",
            "code": script_content,
            "model": "gemini-2.5-flash" # Use a valid model name
        }
    }

    # 4. Send the request
    print(f"Sending {file_path} to API...")
    try:
        response = requests.post(
            api_url, 
            data=json.dumps(payload), 
            headers={"Content-Type": "application/json"}
        )
        
        # 5. Display the AI's recommendation
        if response.status_code == 200:
            result = response.json()
            print("\n--- AI ANALYSIS AND CLOUD RECOMMENDATION ---")
            print(result.get("reply"))
        else:
            print(f"Error {response.status_code}: {response.text}")

    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    upload_and_analyze("myscript.py")