from flask import Flask, request, render_template_string
from transformers import pipeline
import fitz  # PyMuPDF

app = Flask(__name__)
summarizer = pipeline("summarization", model="Falconsai/medical_summarization")

HTML_TEMPLATE = """
<!doctype html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Medical Report Summarizer</title>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
    <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
            --bg: #0b0f1a;
            --surface: #111827;
            --surface2: #1a2233;
            --border: rgba(99, 179, 237, 0.12);
            --accent: #63b3ed;
            --accent2: #76e4d8;
            --text: #e2e8f0;
            --muted: #8499b0;
            --gold: #f6c90e;
        }

        body {
            font-family: 'DM Sans', sans-serif;
            background-color: var(--bg);
            color: var(--text);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 40px 20px;
            overflow-x: hidden;
        }

        /* Ambient background */
        body::before {
            content: '';
            position: fixed;
            inset: 0;
            background:
                radial-gradient(ellipse 60% 50% at 20% 10%, rgba(99,179,237,0.07) 0%, transparent 70%),
                radial-gradient(ellipse 50% 40% at 80% 80%, rgba(118,228,216,0.06) 0%, transparent 70%);
            pointer-events: none;
            z-index: 0;
        }

        /* Subtle dot grid */
        body::after {
            content: '';
            position: fixed;
            inset: 0;
            background-image: radial-gradient(rgba(99,179,237,0.08) 1px, transparent 1px);
            background-size: 32px 32px;
            pointer-events: none;
            z-index: 0;
        }

        .wrapper {
            position: relative;
            z-index: 1;
            width: 100%;
            max-width: 720px;
        }

        /* ── Header ── */
        .header {
            text-align: center;
            margin-bottom: 48px;
            animation: fadeDown 0.7s ease both;
        }

        .badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: rgba(99,179,237,0.08);
            border: 1px solid rgba(99,179,237,0.2);
            border-radius: 100px;
            padding: 5px 14px;
            font-size: 11px;
            font-weight: 500;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: var(--accent);
            margin-bottom: 20px;
        }

        .badge::before {
            content: '';
            width: 6px; height: 6px;
            background: var(--accent2);
            border-radius: 50%;
            box-shadow: 0 0 8px var(--accent2);
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(0.8); }
        }

        h1 {
            font-family: 'Playfair Display', serif;
            font-size: clamp(2rem, 5vw, 2.8rem);
            font-weight: 700;
            line-height: 1.15;
            background: linear-gradient(135deg, #e2e8f0 30%, var(--accent) 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin-bottom: 12px;
        }

        .subtitle {
            color: var(--muted);
            font-size: 15px;
            font-weight: 300;
            max-width: 440px;
            margin: 0 auto;
            line-height: 1.6;
        }

        /* ── Card ── */
        .card {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 20px;
            padding: 40px;
            animation: fadeUp 0.7s ease 0.15s both;
            position: relative;
            overflow: hidden;
        }

        .card::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(99,179,237,0.4), transparent);
        }

        /* ── Upload zone ── */
        .drop-zone {
            border: 2px dashed rgba(99,179,237,0.2);
            border-radius: 14px;
            padding: 44px 28px;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s ease;
            background: rgba(99,179,237,0.02);
            position: relative;
            margin-bottom: 24px;
        }

        .drop-zone:hover, .drop-zone.dragover {
            border-color: var(--accent);
            background: rgba(99,179,237,0.06);
            transform: translateY(-2px);
        }

        .drop-zone input[type="file"] {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            opacity: 0;
            cursor: pointer;
        }

        .upload-icon {
            width: 52px; height: 52px;
            margin: 0 auto 16px;
            background: linear-gradient(135deg, rgba(99,179,237,0.15), rgba(118,228,216,0.1));
            border-radius: 14px;
            display: flex; align-items: center; justify-content: center;
            font-size: 24px;
            border: 1px solid rgba(99,179,237,0.15);
        }

        .drop-label {
            font-size: 15px;
            font-weight: 500;
            color: var(--text);
            margin-bottom: 6px;
        }

        .drop-sub {
            font-size: 12px;
            color: var(--muted);
        }

        .file-name-display {
            margin-top: 14px;
            font-size: 13px;
            color: var(--accent2);
            font-weight: 500;
            min-height: 20px;
            transition: all 0.3s;
        }

        /* ── Button ── */
        .btn-wrap {
            display: flex;
            justify-content: center;
        }

        input[type="submit"] {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            background: linear-gradient(135deg, #3a8fd1 0%, #2a7ab8 100%);
            color: white;
            border: none;
            padding: 14px 40px;
            font-family: 'DM Sans', sans-serif;
            font-size: 15px;
            font-weight: 500;
            border-radius: 100px;
            cursor: pointer;
            transition: all 0.25s ease;
            box-shadow: 0 4px 24px rgba(99,179,237,0.2), 0 0 0 0 rgba(99,179,237,0.4);
            letter-spacing: 0.01em;
            position: relative;
            overflow: hidden;
        }

        input[type="submit"]::before {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(135deg, rgba(255,255,255,0.1), transparent);
            opacity: 0;
            transition: opacity 0.2s;
        }

        input[type="submit"]:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(99,179,237,0.35);
        }

        input[type="submit"]:hover::before { opacity: 1; }
        input[type="submit"]:active { transform: translateY(0); }

        /* ── Divider ── */
        .divider {
            display: flex;
            align-items: center;
            gap: 12px;
            margin: 36px 0 28px;
        }
        .divider::before, .divider::after {
            content: '';
            flex: 1;
            height: 1px;
            background: var(--border);
        }
        .divider span {
            font-size: 11px;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: var(--muted);
        }

        /* ── Summary output ── */
        .result-block {
            animation: fadeUp 0.5s ease both;
        }

        .result-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 16px;
        }

        .result-tag {
            font-size: 11px;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            font-weight: 500;
            color: var(--accent2);
        }

        .result-line {
            flex: 1;
            height: 1px;
            background: linear-gradient(90deg, rgba(118,228,216,0.3), transparent);
        }

        .summary-box {
            background: var(--surface2);
            border: 1px solid rgba(118,228,216,0.12);
            border-radius: 14px;
            padding: 24px 28px;
            font-size: 15px;
            line-height: 1.8;
            color: #c8d8e8;
            white-space: pre-wrap;
            position: relative;
        }

        .summary-box::before {
            content: '"';
            position: absolute;
            top: 10px; left: 18px;
            font-family: 'Playfair Display', serif;
            font-size: 60px;
            color: rgba(99,179,237,0.08);
            line-height: 1;
            pointer-events: none;
        }

        /* ── Footer ── */
        .footer {
            text-align: center;
            margin-top: 32px;
            font-size: 12px;
            color: rgba(132,153,176,0.5);
            animation: fadeUp 0.7s ease 0.3s both;
        }

        /* ── Animations ── */
        @keyframes fadeDown {
            from { opacity: 0; transform: translateY(-20px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
        }
    </style>
</head>
<body>
    <div class="wrapper">

        <div class="header">
            <div class="badge">AI-Powered</div>
            <h1>Medical Report<br>Summarizer</h1>
            <p class="subtitle">Upload a clinical report and receive a concise, accurate AI-generated summary in seconds.</p>
        </div>

        <div class="card">
            <form method="post" enctype="multipart/form-data">

                <div class="drop-zone" id="dropZone">
                    <input type="file" name="report_file" accept=".txt,.pdf" id="fileInput">
                    <div class="upload-icon">📄</div>
                    <div class="drop-label">Drop your file here or click to browse</div>
                    <div class="drop-sub">Supports .txt and .pdf formats</div>
                    <div class="file-name-display" id="fileNameDisplay"></div>
                </div>

                <div class="btn-wrap">
                    <input type="submit" value="✦  Generate Summary">
                </div>

            </form>

            {% if summary %}
            <div class="divider"><span>Result</span></div>
            <div class="result-block">
                <div class="result-header">
                    <span class="result-tag">AI Summary</span>
                    <div class="result-line"></div>
                </div>
                <div class="summary-box">{{ summary }}</div>
            </div>
            {% endif %}
        </div>

        <div class="footer">Powered by Falconsai Medical Summarization Model &nbsp;·&nbsp; For clinical use only</div>

    </div>

    <script>
        const input = document.getElementById('fileInput');
        const display = document.getElementById('fileNameDisplay');
        const zone = document.getElementById('dropZone');

        input.addEventListener('change', () => {
            display.textContent = input.files[0] ? '✓ ' + input.files[0].name : '';
        });

        zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
        zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
        zone.addEventListener('drop', e => {
            e.preventDefault();
            zone.classList.remove('dragover');
            if (e.dataTransfer.files[0]) {
                input.files = e.dataTransfer.files;
                display.textContent = '✓ ' + e.dataTransfer.files[0].name;
            }
        });
    </script>
</body>
</html>
"""


def extract_text_from_pdf(file_stream):
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    return text

@app.route("/", methods=["GET", "POST"])
def summarize_report():
    summary = None
    if request.method == "POST":
        file = request.files.get('report_file')
        if file:
            if file.filename.endswith(".txt"):
                medical_report = file.read().decode("utf-8")
            elif file.filename.endswith(".pdf"):
                medical_report = extract_text_from_pdf(file)
            else:
                return render_template_string(HTML_TEMPLATE, summary="Please upload a valid .txt or .pdf file.")

            result = summarizer(
                medical_report,
                max_length=200,
                min_length=50,
                do_sample=False
            )
            summary = result[0]['summary_text']
    return render_template_string(HTML_TEMPLATE, summary=summary)

if __name__ == "__main__":
    app.run(debug=True)