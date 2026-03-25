# Futuristic 3D Portfolio (Alien Space Theme)

Welcome to the digital frontier! This project is a visually stunning, lightweight 3D portfolio powered by HTML, CSS, JavaScript (Three.js), and Python (Flask). It is designed to feel like an Alien Spaceship terminal exploring the cosmos of code.

## File Structure
- `app.py`: The Flask backend handling routing and the contact form email API.
- `requirements.txt`: Python dependencies.
- `templates/index.html`: The frontend layout, integrating UI over the 3D canvas.
- `static/css/style.css`: The futuristic dark space CSS theme with glassmorphism in action.
- `static/js/main.js`: Three.js scene initialization, falling stars, the rotating 3D alien model, scroll-parallax animations, and API form handling.
- `static/models/`: Add your `alien.glb` 3D model here.

## 1. Local Setup Instructions

1. **Install Python 3.8+** if you haven't already.
2. **Install Dependencies:**
   Open a terminal in the project root (`portfolio` directory) and run:
   ```bash
   pip install -r requirements.txt
   ```
3. **Configure Email (Optional but Recommended):**
   To make the contact form actually send you emails, set these environment variables (or edit them directly in `app.py`):
   - `SMTP_SERVER` (Default: `smtp.gmail.com`)
   - `SMTP_PORT` (Default: `587`)
   - `SMTP_USERNAME` (Your sending email)
   - `SMTP_PASSWORD` (An App Password for your email - **DO NOT USE YOUR REAL ACCOUNT PASSWORD**)
   - `RECEIVER_EMAIL` (Where you want to receive messages).
   *Note:* If you leave the password as `your_app_password`, the app will simply mock sending the email and print the contents to the console, acting as a "dry run".

4. **Add your 3D Model:**
   The project tries to load `static/models/alien.glb`. You can place your 3D Model there.
   If you don't have one, **don't worry!** The code includes a fallback function that dynamically generates a glowing, stylized 3D crystal/ufo shape for you using Three.js primitives.

5. **Run the Server:**
   ```bash
   python app.py
   ```
   Open your browser and navigate to `http://127.0.0.1:5000`. 

## 2. Deployment Guide for PythonAnywhere

PythonAnywhere makes hosting simple Flask apps completely free and beginner-friendly.

1. **Create an Account:** Go to [pythonanywhere.com](https://www.pythonanywhere.com/) and create a free beginner account.
2. **Upload Files:**
   - Go to the **Files** tab.
   - Under `mysite`, upload your `app.py`, `requirements.txt`, and recreate `templates` and `static` directories and upload the respective files into them. Or simply `zip` your local `portfolio` directory, upload the zip, and use a bash console to unzip it.
3. **Set Up a Virtual Environment and Install Requirements:**
   - Go to the **Consoles** tab and open a **Bash console**.
   - Run the following:
   ```bash
   mkvirtualenv myenv --python=python3.10
   cd ~/your_project_folder
   pip install -r requirements.txt
   ```
4. **Configure Web App:**
   - Go to the **Web** tab.
   - Add a new web app. Choose "Manual Configuration" (not the quick Flask setup). Choose Python `3.10`.
   - In the **Virtualenv** section, enter the path to the environment you created (`/home/yourusername/.virtualenvs/myenv`).
   - Open the **WSGI configuration file** (link provided under the "Code" section). Delete everything and add:
   ```python
   import sys

   # Add your project directory to the sys.path
   project_home = '/home/yourusername/portfolio'
   if project_home not in sys.path:
       sys.path = [project_home] + sys.path

   # Import your Flask app (assuming your app variable is named 'app' in 'app.py')
   from app import app as application
   ```
   - Save the WSGI file.
5. **Set Environment Variables:**
   - For SMTP credentials in PythonAnywhere, you can add them to your WSGI script directly or set them up using `.env` handling before `app` is imported. Free tier accounts on PythonAnywhere can access standard SMTP ports for Gmail (`smtp.gmail.com:587`).
6. **Reload and View:**
   - Go back to the **Web** tab, click **Reload your_site.pythonanywhere.com**.
   - Your futuristic portfolio is now live!
