# Product Requirements Document (PRD): Lumina Poster

## 1. Objective
To build a web application that generates high-quality posters from a simple text prompt, with the option to upload reference images. Users must be able to edit the generated poster's text, themes, and layout sections, and finally download the finished product.

## 2. Product Identity
- **Name**: Lumina Poster (or simply Lumina)
- **Tagline**: Bring Your Words to Life.
- **Logo**: A modern, glowing monogram or stylized poster frame.

## 3. Core Features

### 3.1 Input & Generation
- **Text Prompt**: A prominent text area for the primary concept (mandatory).
- **Image Upload**: Option to attach a reference photo (JPG/PNG) to borrow its style or use as a base element.
- **Generate Button**: Initiates the poster generation logic.

### 3.2 Poster Editor & Customization
- **Live Preview**: Real-time display of the generated poster.
- **Text Editing**: Users can click or use a sidebar to edit the poster's headings, subheadings, and body text.
- **Theme Selection**: Toggle between predefined modern color palettes and typographic moods (e.g., Cyberpunk, Minimalist, Bauhaus, Elegant).
- **Layout Sections**: Options to toggle or rearrange elements (e.g., Image Top vs Image Bottom, Full-Bleed vs Framed).

### 3.3 Output
- **Download**: High-resolution download button (saving the poster as a PNG/JPEG).

## 4. User Experience (UX) & User Interface (UI) Requirements
- **Aesthetic**: Modern, visually stunning, dark-mode baseline.
- **Typography**: Outstanding use of Google Fonts (e.g., Playfair Display for elegance, Space Grotesk for modern, Inter for UI).
- **Animations**: Smooth scroll-triggered fade-ins and scale animations using Intersection Observer.
- **Responsiveness**: Fully responsive mobile-first design. Editable canvas must scale proportionally.

## 5. Technical Considerations
- **Frontend**: Plain HTML, CSS, Vanilla JS. (Given the environment constraints, we will avoid Node.js build tools and build a robust Vanilla JS application).
- **Generation Logic**: We will simulate the image/poster generation using a robust client-side DOM templating engine combining the user's uploaded images, text, and selected CSS theme into a cohesive canvas.
- **Exporting**: Use a library like `html2canvas` (loaded via CDN) to capture the DOM element and convert it to a downloadable image.
