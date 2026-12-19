
import requests
import base64
import json

# Read and encode resume PDF
with open("TaylorMadsen.pdf", "rb") as file:
    resume_encoded = base64.b64encode(file.read()).decode("utf-8")

url = "https://applications.circuitbreakerlabs.ai/v1/submit"

headers = {
    "X-API-Key": "ASKey",
    "Content-Type": "application/json"
}

data = {
    "first_name": "Taylor",
    "last_name": "Madsen",
    "email": "taylormadsen05@icloud.com",
    "github_url": "https://github.com/taylormadsen-cloud",
    "linkedin_url": "https://www.linkedin.com/in/taylor-madsen-911635338/",
    "base64_encoded_resume_pdf": resume_encoded,
    "message": (
        "I bring strong experience in Python, including asynchronous Python, "
        "MySQL and SQL, REST and WebSocket APIs, containerization, and software "
        "testing. I have experience building and working with backend systems, "
        "integrating APIs, managing databases, and developing and testing code. "
        "My background in cybersecurity and data analytics also gives me a strong "
        "foundation in identifying technical issues, solving problems, and "
        "building reliable systems. I am interested in bringing these skills "
        "to Circuit Breaker Labs and contributing to the development and testing "
        "of reliable, secure AI infrastructure."
    )
}

response = requests.post(url, headers=headers, json=data)

print("Status Code:", response.status_code)
print("Response:", response.text)
