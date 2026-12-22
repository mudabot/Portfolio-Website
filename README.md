# Personal Portfolio Website

## Overview
A modern and responsive portfolio website built with HTML, CSS, and JavaScript to showcase my professional work, skills, and experiences.

## Table of Contents
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Browser Support](#browser-support)
- [Development](#development)
 

## Features
- Responsive design that works on desktop and mobile devices
- Modern UI/UX with smooth animations
- Portfolio section to showcase projects
- About me section
- Skills and expertise showcase
- Contact form
- Social media integration
- Dark/Light mode toggle
- Interactive navigation menu

## Technologies Used
- HTML
- CSS
- JavaScript


## Project Structure
```
Portfolio-Website/
├── assets/
│   ├── css/        (stylesheets)
│   ├── images/     (logo, backgrounds, photos)
│   ├── projects/   (project screenshots)
│   └── script.js
├── pages/          (about, contact, projects, services)
├── index.html
└── README.md
```

## Quick Start
1. Download or clone the repository
2. Open index.html in your browser
3. Start customizing with your content

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)


## Performance Optimization
- Images are served as WebP/AVIF
- Planned: minified CSS/JS and caching headers

## Development
To modify this portfolio:
1. Make changes to HTML/CSS/JS files
2. Test in multiple browsers
3. Ensure mobile responsiveness
4. Validate HTML/CSS


## API address

The pages talk to the portfolio API. The address lives in one place, `assets/config.js`:

```js
window.PORTFOLIO_API_BASE = "http://127.0.0.1:8000";   // local default
```

When the API is deployed, change it to your live address (for example `https://your-api.onrender.com`).
Nothing else needs editing.

## Icons

Icons are a small local set in `assets/css/icons.css` (Font Awesome Free, CC BY 4.0), so there is no icon-font download.
To add one, copy its SVG from fontawesome.com and add a `.fa-name` rule like the existing ones.
