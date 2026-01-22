# Flashcard Generator

An AI-powered flashcard generator that transforms your documents into interactive multiple-choice quizzes. Upload any document and let AI create study flashcards automatically.

## Features

- **Multi-format Support** - Upload PDF, DOCX, PPTX, TXT, or Markdown files
- **AI-Generated Questions** - Automatically generates multiple-choice questions with 4 options
- **Interactive Quiz Interface** - Clean, modern UI with instant feedback on answers
- **Search Functionality** - Quickly find specific flashcards by keyword
- **AI Assistant** - Ask questions and get detailed explanations while studying
- **Progress Tracking** - See your score and time taken at the end
- **Results Summary** - Visual percentage score with performance feedback

## Tech Stack

- **Backend**: Python, Flask
- **AI**: Groq API (Llama 3.1)
- **Frontend**: HTML, CSS, JavaScript
- **File Parsing**: PyPDF2, python-docx, python-pptx, markdown

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/flashcard-generator.git
   cd flashcard-generator
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up your Groq API key**

   Get a free API key at [https://console.groq.com/](https://console.groq.com/)

   ```bash
   export GROQ_API_KEY="your-api-key-here"
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Open in browser**

   Navigate to [http://localhost:5000](http://localhost:5000)

## Usage

1. **Upload a Document**
   - Drag and drop a file onto the upload area, or click to browse
   - Supported formats: PDF, DOCX, PPTX, TXT, MD

2. **Generate Flashcards**
   - Choose the number of flashcards (1-20)
   - Click "Generate Flashcards"

3. **Study**
   - Answer multiple-choice questions
   - Get instant feedback (green = correct, red = incorrect)
   - Use Previous/Next buttons to navigate

4. **Search**
   - Click the search icon to find specific flashcards
   - Search through questions and answers

5. **Ask AI**
   - Click "Ask AI for Help" for detailed explanations
   - Ask about concepts, why answers are correct/incorrect, or request more information

6. **View Results**
   - See your final score and percentage
   - View time taken to complete the quiz
   - Try again or upload a new file

## Project Structure

```
flashcard-generator/
├── app.py                 # Flask web server
├── file_parser.py         # Multi-format file parsing
├── flashcard_generator.py # AI question generation
├── requirements.txt       # Python dependencies
├── README.md              # Documentation
├── templates/
│   └── index.html         # Web interface
└── static/
    ├── style.css          # Styling
    └── script.js          # Frontend logic
```

## Supported File Formats

| Format | Extension | Library Used |
|--------|-----------|--------------|
| PDF | `.pdf` | PyPDF2 |
| Word | `.docx` | python-docx |
| PowerPoint | `.pptx` | python-pptx |
| Text | `.txt` | Native Python |
| Markdown | `.md` | markdown |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Serve main page |
| POST | `/upload` | Upload and parse file |
| POST | `/generate` | Generate flashcards from content |
| POST | `/ask` | Ask AI a question |
| GET | `/formats` | Get supported file formats |

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GROQ_API_KEY` | Your Groq API key | Yes |

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Groq](https://groq.com/) for fast AI inference
- [Flask](https://flask.palletsprojects.com/) for the web framework
- [Llama 3.1](https://ai.meta.com/llama/) for the language model
