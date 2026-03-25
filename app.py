from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
import time
import re

app = Flask(__name__)
CORS(app)

# Configuration for Email (In production, use environment variables)
SMTP_SERVER = os.environ.get('SMTP_SERVER', 'smtp.gmail.com')
SMTP_PORT = int(os.environ.get('SMTP_PORT', 587))
SMTP_USERNAME = os.environ.get('SMTP_USERNAME', 'your_email@gmail.com')
SMTP_PASSWORD = os.environ.get('SMTP_PASSWORD', 'your_app_password')
RECEIVER_EMAIL = os.environ.get('RECEIVER_EMAIL', 'your_email@gmail.com')

# OpenAI Key (Optional)
OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY')
if OPENAI_API_KEY:
    try:
        import openai
        openai.api_key = OPENAI_API_KEY
    except ImportError:
        OPENAI_API_KEY = None

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/contact', methods=['POST'])
def contact():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    message = data.get('message')

    if not all([name, email, message]):
        return jsonify({"success": False, "error": "Missing required fields"}), 400

    try:
        # Create message
        msg = MIMEMultipart()
        msg['From'] = SMTP_USERNAME
        msg['To'] = RECEIVER_EMAIL
        msg['Subject'] = f"New Portfolio Contact from {name}"

        body = f"Name: {name}\nEmail: {email}\n\nMessage:\n{message}"
        msg.attach(MIMEText(body, 'plain'))

        # Log to console for debugging when email credentials are not set
        print(f"--- EMAIL INTENT ---")
        print(f"To: {RECEIVER_EMAIL}")
        print(f"Subject: {msg['Subject']}")
        print(f"Body:\n{body}")
        print(f"--------------------")

        # Attempt to send email ONLY if password is not the default placeholder
        if SMTP_PASSWORD != 'your_app_password':
            server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
            server.starttls()
            server.login(SMTP_USERNAME, SMTP_PASSWORD)
            text = msg.as_string()
            server.sendmail(SMTP_USERNAME, RECEIVER_EMAIL, text)
            server.quit()
        else:
            print("Email not sent: SMTP_PASSWORD is not configured. Logged attempt instead.")
            
        return jsonify({"success": True, "message": "Message successfully transmitted!"})
    except Exception as e:
        print(f"Error sending email: {e}")
        return jsonify({"success": False, "error": "Transmission failed. Check alignment."}), 500

def get_rule_based_response(message):
    message = message.lower()
    if re.search(r'\b(hello|hi|hey|greetings|hola)\b', message):
        return "Greetings, Earthling! I am SC-AI, Sayan's personal assistant construct. How may I assist you today?"
    elif re.search(r'\b(who|what|about are you)\b', message) or 'sayan' in message:
        return "Sayan Chowdhury is an explorer of the digital realm, specializing in Information Security and Computer Science. I am his AI construct designed to assist visitors."
    elif re.search(r'\b(skill|skills|technologies|stack|language|framework)\b', message):
        return "Sayan's skill core includes Python, JavaScript, HTML/CSS, Flask, C++, and Cybersecurity protocols. His expertise spans across full-stack development and security defense mechanisms."
    elif re.search(r'\b(project|projects|work|portfolio)\b', message):
        return "Sayan's mission logs feature a Secure Comms Protocol (encrypted chat), a Malware Scanner Engine (local anomaly detection via C++), and a Vulnerability Dashboard tracking CVEs. Which one would you like to know more about?"
    elif re.search(r'\b(contact|email|hire|message)\b', message):
        return "You can initiate contact through the form in the 'Contact' section below, or transmit a message directly to his email: sayan.chowdhury@example.com."
    elif re.search(r'\b(github|linkedin|social|twitter)\b', message):
        return "You can access his archives via GitHub, or establish professional links via LinkedIn. Check the 'Initiate Contact' section for direct transmission links."
    elif re.search(r'\b(bye|goodbye|exit|quit|later)\b', message):
        return "Signing off. Safe travels through the cosmos!"
    else:
        return "I am processing your query... As a localized construct, my knowledge base focuses on Sayan's portfolio, skills, and projects. Could you rephrase your question regarding his mission logs or skill core?"

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data.get('message', '')

    if not user_message:
        return jsonify({"success": False, "error": "Empty transmission."}), 400

    try:
        # Simulate processing delay
        time.sleep(1)
        
        # If OpenAI is configured, use it
        if OPENAI_API_KEY:
            try:
                response = openai.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are SC-AI, Sayan Chowdhury's witty, futuristic, space-themed AI assistant. Sayan is a B.Tech CSE student specializing in Information Security. Answer questions about his skills (Python, JS, Flask, C++, CyberSec), projects (Secure Comms Protocol, Malware Scanner Engine, Vulnerability Dashboard), and contact info briefly and engagingly."},
                        {"role": "user", "content": user_message}
                    ],
                    max_tokens=150
                )
                ai_response = response.choices[0].message.content
                return jsonify({"success": True, "response": ai_response})
            except Exception as openai_err:
                print(f"OpenAI fallback: {openai_err}")
                # Fallback to rule-based if OpenAI fails
                pass 
                
        # Rule-based fallback
        bot_reply = get_rule_based_response(user_message)
        return jsonify({"success": True, "response": bot_reply})
        
    except Exception as e:
        print(f"Error in chat endpoint: {e}")
        return jsonify({"success": False, "error": "Communication array malfunction. Please try again."}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
