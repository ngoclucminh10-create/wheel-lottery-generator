# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Customizable Offline Wheel Lottery Generator** - a web application that allows users to create custom spinning wheel games and export them as standalone HTML files for offline use.

## Architecture

The project follows a **pure frontend architecture** with no backend dependencies:

- **Technology Stack**: Plain HTML, CSS, and JavaScript (no frameworks)
- **Export Format**: Self-contained single HTML file with embedded CSS/JavaScript
- **Deployment**: Static files that can run directly in the browser (including file:// protocol)

## Core Components

### Configuration Module
- Title input for the wheel
- Dynamic option management with weight controls
- Theme selection (preset color schemes)
- "Average Weight" quick action

### Game Engine
- Canvas-based wheel rendering with weighted sectors
- Physics-based rotation animation (acceleration → deceleration)
- Random outcome generation based on final angle position
- Full-screen modal interface

### Export System
- Generates standalone HTML files with embedded configuration
- Template-based injection of user settings
- No external dependencies in exported files

## Development Workflow

Since this is a vanilla JavaScript project:

1. **Local Development**: Open `index.html` directly in browser
2. **No Build Process**: All files are served as-is
3. **Testing**: Manual testing in different browsers
4. **Export Validation**: Test generated HTML files in offline mode

## Key Requirements

- **Mobile Responsive**: Must work on mobile browsers (portrait mode)
- **Offline Capability**: Exported files run without internet connection
- **File Size**: Keep exported HTML under 200KB for fast loading
- **Animation Performance**: Maintain 60fps during wheel rotation
- **Browser Compatibility**: Support modern browsers (Chrome, Safari, Edge, Firefox)

## File Structure (Planned)

```
wheel-lottery/
├── index.html          # Configuration interface
├── style.css          # Global styles and themes
├── script.js          # Main application logic
├── template.html      # Export template
└── assets/            # Theme assets if needed
```

## Implementation Notes

- Uses **Canvas API** for wheel rendering and animation
- **CSS Animations** combined with JavaScript for smooth rotation
- **File API** for downloading generated HTML
- **Template Literals** for dynamic HTML generation
- No external libraries or frameworks to maintain minimal file size