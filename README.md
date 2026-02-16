# Waybar Maker 🎨

A modern web application for designing and generating Waybar configurations with ease.

## Features

- **Visual Designer**: Intuitive interface to configure your Waybar bar
- **Module Management**: Add, configure, and organize modules for left, center, and right positions
- **Live Preview**: See your configuration in real-time
- **Config Generator**: Automatically generates valid JSONC configuration files
- **Download**: Export your configuration with one click
- **Persistent State**: Your work is automatically saved in the browser

## Supported Modules

- Battery
- Clock
- CPU
- Memory
- Network
- PulseAudio
- Tray
- Workspaces
- Window
- Idle Inhibitor
- Custom (for custom scripts)

## Usage

1. **Open the application**: Simply open `index.html` in your web browser
2. **Configure Bar Settings**: Set position, layer, height, spacing, and margins
3. **Add Modules**: Click "Add Module" in the desired section (left/center/right)
4. **Configure Modules**: Select a module type and configure its properties
5. **Preview**: See your configuration update in real-time
6. **Download**: Click the download button to save your `config.jsonc` file
7. **Install**: Copy the downloaded file to `~/.config/waybar/config.jsonc`

## Installation

No installation required! Just open `index.html` in any modern web browser.

## File Structure

```
waybar-maker/
├── index.html      # Main HTML file
├── styles.css      # Styling
├── script.js       # Application logic
└── README.md       # This file
```

## Browser Support

Works in all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Notes

- The configuration is saved locally in your browser's localStorage
- Generated configs follow the official Waybar JSONC format
- Custom modules allow you to add any custom script or command

## Contributing

Feel free to submit issues or pull requests to improve Waybar Maker!

## License

MIT License - Feel free to use and modify as needed.
