"""
Flask web server for flashcard generator.
Handles file uploads and flashcard generation.
"""

import os
import tempfile
from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename

from file_parser import parse_file, get_supported_formats
from flashcard_generator import generate_flashcards, ask_ai

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

ALLOWED_EXTENSIONS = {'pdf', 'docx', 'pptx', 'txt', 'md'}


def allowed_file(filename: str) -> bool:
    """Check if file extension is allowed."""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/')
def index():
    """Serve the main page."""
    return render_template('index.html')


@app.route('/upload', methods=['POST'])
def upload_file():
    """Handle file upload and extract text content."""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not allowed_file(file.filename):
        supported = ', '.join(ALLOWED_EXTENSIONS)
        return jsonify({'error': f'File type not supported. Supported: {supported}'}), 400

    try:
        # Save file temporarily
        filename = secure_filename(file.filename)
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(filename)[1]) as tmp:
            file.save(tmp.name)
            temp_path = tmp.name

        # Parse file content
        content = parse_file(temp_path)

        # Clean up temp file
        os.unlink(temp_path)

        if not content.strip():
            return jsonify({'error': 'Could not extract text from file'}), 400

        return jsonify({
            'success': True,
            'content': content,
            'filename': filename
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/generate', methods=['POST'])
def generate():
    """Generate flashcards from content."""
    data = request.get_json()

    if not data or 'content' not in data:
        return jsonify({'error': 'No content provided'}), 400

    content = data['content']
    num_cards = data.get('num_cards', 5)

    # Validate num_cards
    try:
        num_cards = int(num_cards)
        num_cards = max(1, min(20, num_cards))  # Limit between 1 and 20
    except (ValueError, TypeError):
        num_cards = 5

    try:
        flashcards = generate_flashcards(content, num_cards)

        if not flashcards:
            return jsonify({'error': 'Could not generate flashcards from content'}), 400

        return jsonify({
            'success': True,
            'flashcards': flashcards
        })

    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'Failed to generate flashcards: {str(e)}'}), 500


@app.route('/formats')
def formats():
    """Return list of supported file formats."""
    return jsonify({'formats': get_supported_formats()})


@app.route('/ask', methods=['POST'])
def ask():
    """Ask AI a question about the current flashcard content."""
    data = request.get_json()

    if not data or 'question' not in data:
        return jsonify({'error': 'No question provided'}), 400

    question = data['question']
    context = data.get('context', '')
    flashcard = data.get('flashcard', {})

    try:
        answer = ask_ai(question, context, flashcard)
        return jsonify({
            'success': True,
            'answer': answer
        })

    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'Failed to get answer: {str(e)}'}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)
