// Application state
let state = {
    position: 'top',
    layer: 'bottom',
    height: 30,
    spacing: 4,
    margin: '0',
    modules: {
        left: [],
        center: [],
        right: []
    },
    currentModulePosition: null,
    currentModuleConfig: null
};

// Module templates with default configurations
const moduleTemplates = {
    battery: {
        type: 'battery',
        format: '{capacity}% {icon}',
        'format-charging': '{capacity}% 󰂄',
        'format-plugged': '{capacity}% 󰂄',
        'format-alt': '{icon} {capacity}%',
        'format-full': '{capacity}% {icon}',
        'format-critical': '{capacity}% {icon}',
        states: {
            warning: 30,
            critical: 15
        }
    },
    clock: {
        type: 'clock',
        format: '{:%Y-%m-%d %H:%M}',
        'format-alt': '{:%Y-%m-%d %H:%M:%S}',
        'tooltip-format': '<big>{:%Y %B}</big>\n<tt><small>{calendar}</small></tt>',
        calendar: {
            mode: 'year',
            'mode-mon-col': 3,
            'weeks-pos': 'right',
            'on-scroll': 1,
            'on-click-right': 'mode',
            format: {
                months: '<span color=\'#ffead3\'><b>{}</b></span>',
                days: '<span color=\'#ecc6d9\'>{}</span>',
                weeks: '<span color=\'#99ffdd\'>W{}</span>',
                weekdays: '<span color=\'#ffcc66\'>W{}</span>',
                today: '<span color=\'#ff6699\'><b><u>{}</u></b></span>'
            }
        }
    },
    cpu: {
        type: 'cpu',
        format: '{usage}% 󰻠',
        interval: 10
    },
    memory: {
        type: 'memory',
        format: '{}% 󰍛',
        interval: 30
    },
    network: {
        type: 'network',
        'format-wifi': '{essid} ({signalStrength}%) 󰤨',
        'format-ethernet': '{ipaddr}/{cidr} 󰈀',
        'format-linked': '{ifname} (No IP) 󰈀',
        'format-disconnected': 'Disconnected ⚠',
        'format-alt': '{ifname}: {ipaddr}/{cidr}',
        'tooltip-format': '{essid} - {ipaddr}',
        'tooltip-format-wifi': '{essid} ({signalStrength}%) - {ipaddr}',
        'tooltip-format-ethernet': '{ipaddr}/{cidr}',
        'tooltip-format-disconnected': 'Disconnected',
        interval: 5
    },
    pulseaudio: {
        type: 'pulseaudio',
        format: '{volume}% {icon} {format_source}',
        'format-bluetooth': '{volume}% {icon} {format_source}',
        'format-bluetooth-muted': '󰸈 {format_source}',
        'format-muted': '󰝟 {format_source}',
        'format-source': '{volume}% 󰍬',
        'format-source-muted': '󰍭',
        'format-icons': {
            headphone: '󰋋',
            'hands-free': '󰋎',
            headset: '󰋎',
            phone: '󰄜',
            portable: '󰦧',
            car: '󰄋'
        },
        'on-click': 'pavucontrol'
    },
    tray: {
        type: 'tray',
        'icon-size': 21,
        spacing: 10
    },
    workspaces: {
        type: 'workspaces',
        format: '{name}: {icon}',
        'format-icons': {
            '1': '󰈹',
            '2': '󰉋',
            '3': '󰊌',
            '4': '󰊍',
            '5': '󰊎',
            urgent: '󰃜',
            focused: '󰮯',
            default: '󰊓'
        },
        'disable-scroll': true,
        'all-outputs': true
    },
    window: {
        type: 'window',
        format: '{class}',
        'max-length': 50
    },
    idle_inhibitor: {
        type: 'idle_inhibitor',
        format: '{icon}',
        'format-icons': {
            activated: '󰒳',
            deactivated: '󰒲'
        }
    },
    custom: {
        type: 'custom',
        format: '',
        exec: '',
        'return-type': 'json',
        interval: 5
    }
};

// Initialize the application
function init() {
    // Load saved state from localStorage if available
    const savedState = localStorage.getItem('waybar-maker-state');
    if (savedState) {
        try {
            state = { ...state, ...JSON.parse(savedState) };
        } catch (e) {
            console.error('Failed to load saved state:', e);
        }
    }

    // Set up event listeners
    document.getElementById('position').addEventListener('change', updateConfig);
    document.getElementById('layer').addEventListener('change', updateConfig);
    document.getElementById('height').addEventListener('input', updateConfig);
    document.getElementById('spacing').addEventListener('input', updateConfig);
    document.getElementById('margin').addEventListener('input', updateConfig);

    // Initial render
    renderModules();
    updateConfig();
}

// Add module to a position
function addModule(position) {
    state.currentModulePosition = position;
    state.currentModuleConfig = null;
    const modal = document.getElementById('module-modal');
    modal.style.display = 'block';
    
    // Reset module type to first option
    const moduleTypeSelect = document.getElementById('module-type');
    if (moduleTypeSelect) {
        moduleTypeSelect.value = 'battery';
    }
    
    // Render the form
    renderModuleConfigForm();
}

// Render module configuration form
function renderModuleConfigForm() {
    const moduleType = document.getElementById('module-type').value;
    const configContainer = document.getElementById('module-config');
    
    // Remove existing event listener to avoid duplicates
    const moduleTypeSelect = document.getElementById('module-type');
    const newSelect = moduleTypeSelect.cloneNode(true);
    moduleTypeSelect.parentNode.replaceChild(newSelect, moduleTypeSelect);
    newSelect.value = moduleType;
    newSelect.addEventListener('change', renderModuleConfigForm);
    
    // Get template for the module type
    const template = moduleTemplates[moduleType] || {};
    
    let html = '';
    
    // Common properties for all modules
    if (moduleType === 'custom') {
        html += `
            <div class="form-group">
                <label for="custom-exec">Command:</label>
                <input type="text" id="custom-exec" value="${template.exec || ''}" placeholder="e.g., echo 'Hello'">
            </div>
            <div class="form-group">
                <label for="custom-format">Format:</label>
                <input type="text" id="custom-format" value="${template.format || ''}" placeholder="e.g., {}">
            </div>
            <div class="form-group">
                <label for="custom-interval">Interval (seconds):</label>
                <input type="number" id="custom-interval" value="${template.interval || 5}" min="1">
            </div>
            <div class="form-group">
                <label for="custom-return-type">Return Type:</label>
                <select id="custom-return-type">
                    <option value="json" ${template['return-type'] === 'json' ? 'selected' : ''}>JSON</option>
                    <option value="text" ${template['return-type'] === 'text' ? 'selected' : ''}>Text</option>
                </select>
            </div>
        `;
    } else {
        // Module-specific properties
        switch (moduleType) {
            case 'battery':
                html += `
                    <div class="form-group">
                        <label for="battery-format">Format:</label>
                        <input type="text" id="battery-format" value="${escapeHtml(template.format || '{capacity}% {icon}')}">
                    </div>
                    <div class="form-group">
                        <label for="battery-warning">Warning Threshold:</label>
                        <input type="number" id="battery-warning" value="${template.states?.warning || 30}" min="0" max="100">
                    </div>
                    <div class="form-group">
                        <label for="battery-critical">Critical Threshold:</label>
                        <input type="number" id="battery-critical" value="${template.states?.critical || 15}" min="0" max="100">
                    </div>
                `;
                break;
            case 'clock':
                html += `
                    <div class="form-group">
                        <label for="clock-format">Format:</label>
                        <input type="text" id="clock-format" value="${escapeHtml(template.format || '{:%Y-%m-%d %H:%M}')}">
                    </div>
                    <div class="form-group">
                        <label for="clock-format-alt">Format Alt:</label>
                        <input type="text" id="clock-format-alt" value="${escapeHtml(template['format-alt'] || '{:%Y-%m-%d %H:%M:%S}')}">
                    </div>
                `;
                break;
            case 'cpu':
            case 'memory':
                html += `
                    <div class="form-group">
                        <label for="${moduleType}-format">Format:</label>
                        <input type="text" id="${moduleType}-format" value="${escapeHtml(template.format || '{}%')}">
                    </div>
                    <div class="form-group">
                        <label for="${moduleType}-interval">Interval (seconds):</label>
                        <input type="number" id="${moduleType}-interval" value="${template.interval || 10}" min="1">
                    </div>
                `;
                break;
            case 'network':
                html += `
                    <div class="form-group">
                        <label for="network-format-wifi">Format WiFi:</label>
                        <input type="text" id="network-format-wifi" value="${escapeHtml(template['format-wifi'] || '{essid} ({signalStrength}%) 󰤨')}">
                    </div>
                    <div class="form-group">
                        <label for="network-format-ethernet">Format Ethernet:</label>
                        <input type="text" id="network-format-ethernet" value="${escapeHtml(template['format-ethernet'] || '{ipaddr}/{cidr} 󰈀')}">
                    </div>
                    <div class="form-group">
                        <label for="network-interval">Interval (seconds):</label>
                        <input type="number" id="network-interval" value="${template.interval || 5}" min="1">
                    </div>
                `;
                break;
            case 'pulseaudio':
                html += `
                    <div class="form-group">
                        <label for="pulseaudio-format">Format:</label>
                        <input type="text" id="pulseaudio-format" value="${escapeHtml(template.format || '{volume}% {icon} {format_source}')}">
                    </div>
                    <div class="form-group">
                        <label for="pulseaudio-on-click">On Click Command:</label>
                        <input type="text" id="pulseaudio-on-click" value="${escapeHtml(template['on-click'] || 'pavucontrol')}">
                    </div>
                `;
                break;
            case 'tray':
                html += `
                    <div class="form-group">
                        <label for="tray-icon-size">Icon Size:</label>
                        <input type="number" id="tray-icon-size" value="${template['icon-size'] || 21}" min="10" max="50">
                    </div>
                    <div class="form-group">
                        <label for="tray-spacing">Spacing:</label>
                        <input type="number" id="tray-spacing" value="${template.spacing || 10}" min="0" max="30">
                    </div>
                `;
                break;
            case 'workspaces':
                html += `
                    <div class="form-group">
                        <label for="workspaces-format">Format:</label>
                        <input type="text" id="workspaces-format" value="${escapeHtml(template.format || '{name}: {icon}')}">
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="workspaces-disable-scroll" ${template['disable-scroll'] ? 'checked' : ''}>
                            Disable Scroll
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="workspaces-all-outputs" ${template['all-outputs'] ? 'checked' : ''}>
                            All Outputs
                        </label>
                    </div>
                `;
                break;
            case 'window':
                html += `
                    <div class="form-group">
                        <label for="window-format">Format:</label>
                        <input type="text" id="window-format" value="${escapeHtml(template.format || '{class}')}">
                    </div>
                    <div class="form-group">
                        <label for="window-max-length">Max Length:</label>
                        <input type="number" id="window-max-length" value="${template['max-length'] || 50}" min="10" max="200">
                    </div>
                `;
                break;
            case 'idle_inhibitor':
                html += `
                    <div class="form-group">
                        <label for="idle-format">Format:</label>
                        <input type="text" id="idle-format" value="${escapeHtml(template.format || '{icon}')}">
                    </div>
                `;
                break;
            default:
                html += '<p>No additional configuration needed for this module.</p>';
        }
    }
    
    configContainer.innerHTML = html;
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Save module configuration
function saveModule() {
    const position = state.currentModulePosition;
    if (!position) {
        alert('Error: No position selected');
        return;
    }
    
    const moduleType = document.getElementById('module-type').value;
    const template = JSON.parse(JSON.stringify(moduleTemplates[moduleType] || {}));
    
    // Get module-specific config
    const config = { ...template };
    
    if (moduleType === 'custom') {
        const execEl = document.getElementById('custom-exec');
        const formatEl = document.getElementById('custom-format');
        const intervalEl = document.getElementById('custom-interval');
        const returnTypeEl = document.getElementById('custom-return-type');
        
        if (execEl) config.exec = execEl.value;
        if (formatEl) config.format = formatEl.value;
        if (intervalEl) config.interval = parseInt(intervalEl.value) || 5;
        if (returnTypeEl) config['return-type'] = returnTypeEl.value;
    } else {
        // Collect module-specific fields based on module type
        switch (moduleType) {
            case 'battery':
                const batteryFormat = document.getElementById('battery-format');
                const batteryWarning = document.getElementById('battery-warning');
                const batteryCritical = document.getElementById('battery-critical');
                if (batteryFormat) config.format = batteryFormat.value;
                if (batteryWarning || batteryCritical) {
                    config.states = config.states || {};
                    if (batteryWarning) config.states.warning = parseInt(batteryWarning.value) || 30;
                    if (batteryCritical) config.states.critical = parseInt(batteryCritical.value) || 15;
                }
                break;
            case 'clock':
                const clockFormat = document.getElementById('clock-format');
                const clockFormatAlt = document.getElementById('clock-format-alt');
                if (clockFormat) config.format = clockFormat.value;
                if (clockFormatAlt) config['format-alt'] = clockFormatAlt.value;
                break;
            case 'cpu':
            case 'memory':
                const formatEl = document.getElementById(`${moduleType}-format`);
                const intervalEl = document.getElementById(`${moduleType}-interval`);
                if (formatEl) config.format = formatEl.value;
                if (intervalEl) config.interval = parseInt(intervalEl.value) || 10;
                break;
            case 'network':
                const networkWifi = document.getElementById('network-format-wifi');
                const networkEthernet = document.getElementById('network-format-ethernet');
                const networkInterval = document.getElementById('network-interval');
                if (networkWifi) config['format-wifi'] = networkWifi.value;
                if (networkEthernet) config['format-ethernet'] = networkEthernet.value;
                if (networkInterval) config.interval = parseInt(networkInterval.value) || 5;
                break;
            case 'pulseaudio':
                const pulseFormat = document.getElementById('pulseaudio-format');
                const pulseOnClick = document.getElementById('pulseaudio-on-click');
                if (pulseFormat) config.format = pulseFormat.value;
                if (pulseOnClick) config['on-click'] = pulseOnClick.value;
                break;
            case 'tray':
                const trayIconSize = document.getElementById('tray-icon-size');
                const traySpacing = document.getElementById('tray-spacing');
                if (trayIconSize) config['icon-size'] = parseInt(trayIconSize.value) || 21;
                if (traySpacing) config.spacing = parseInt(traySpacing.value) || 10;
                break;
            case 'workspaces':
                const workspacesFormat = document.getElementById('workspaces-format');
                const workspacesDisableScroll = document.getElementById('workspaces-disable-scroll');
                const workspacesAllOutputs = document.getElementById('workspaces-all-outputs');
                if (workspacesFormat) config.format = workspacesFormat.value;
                if (workspacesDisableScroll) config['disable-scroll'] = workspacesDisableScroll.checked;
                if (workspacesAllOutputs) config['all-outputs'] = workspacesAllOutputs.checked;
                break;
            case 'window':
                const windowFormat = document.getElementById('window-format');
                const windowMaxLength = document.getElementById('window-max-length');
                if (windowFormat) config.format = windowFormat.value;
                if (windowMaxLength) config['max-length'] = parseInt(windowMaxLength.value) || 50;
                break;
            case 'idle_inhibitor':
                const idleFormat = document.getElementById('idle-format');
                if (idleFormat) config.format = idleFormat.value;
                break;
        }
    }
    
    // Ensure type is set
    config.type = moduleType;
    
    // Add to modules array
    if (!state.modules[position]) {
        state.modules[position] = [];
    }
    
    state.modules[position].push({
        id: Date.now(),
        ...config
    });
    
    closeModuleModal();
    renderModules();
    updateConfig();
    saveState();
}

// Delete module
function deleteModule(position, index) {
    state.modules[position].splice(index, 1);
    renderModules();
    updateConfig();
    saveState();
}

// Render modules in the UI
function renderModules() {
    ['left', 'center', 'right'].forEach(position => {
        const container = document.getElementById(`modules-${position}`);
        const modules = state.modules[position] || [];
        
        if (modules.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.9em; text-align: center; padding: 10px;">No modules</p>';
            return;
        }
        
        container.innerHTML = modules.map((module, index) => `
            <div class="module-item">
                <span class="module-item-name">${module.type || 'custom'}</span>
                <div class="module-item-actions">
                    <button class="btn-icon" onclick="deleteModule('${position}', ${index})" title="Delete">🗑️</button>
                </div>
            </div>
        `).join('');
    });
}

// Update preview
function updatePreview() {
    const preview = document.getElementById('waybar-preview');
    const bar = document.getElementById('waybar-bar');
    if (!preview || !bar) return;

    const pos = state.position || 'top';

    // Position bar on screen: top / bottom / left / right
    preview.classList.remove('position-top', 'position-bottom', 'position-left', 'position-right');
    preview.classList.add('position-' + pos);
    bar.classList.remove('position-top', 'position-bottom', 'position-left', 'position-right');
    bar.classList.add('position-' + pos);

    // Update bar style
    bar.style.height = state.height + 'px';
    bar.style.gap = state.spacing + 'px';
    bar.style.margin = state.margin;

    // Update module previews
    ['left', 'center', 'right'].forEach(slot => {
        const container = bar.querySelector('.modules-' + slot + '-preview');
        if (!container) return;
        const modules = state.modules[slot] || [];
        container.innerHTML = modules.map(module =>
            '<span class="module-preview-item">' + (module.type || 'custom') + '</span>'
        ).join('');
    });
}

// Generate config
function generateConfig() {
    const config = {
        position: state.position,
        layer: state.layer,
        height: state.height,
        spacing: state.spacing,
        margin: state.margin,
        'modules-left': state.modules.left.map(m => {
            const { id, ...moduleConfig } = m;
            return moduleConfig;
        }),
        'modules-center': state.modules.center.map(m => {
            const { id, ...moduleConfig } = m;
            return moduleConfig;
        }),
        'modules-right': state.modules.right.map(m => {
            const { id, ...moduleConfig } = m;
            return moduleConfig;
        })
    };
    
    // Convert to JSONC format (JSON with comments support)
    let jsonc = JSON.stringify(config, null, 2);
    
    // Add header comment
    jsonc = `// Waybar Configuration
// Generated by Waybar Maker
// ${new Date().toLocaleString()}

${jsonc}`;
    
    return jsonc;
}

// Update config display
function updateConfig() {
    // Update state from form inputs
    state.position = document.getElementById('position').value;
    state.layer = document.getElementById('layer').value;
    state.height = parseInt(document.getElementById('height').value);
    state.spacing = parseInt(document.getElementById('spacing').value);
    state.margin = document.getElementById('margin').value;
    
    // Generate and display config
    const config = generateConfig();
    document.getElementById('config-output').textContent = config;
    
    // Update preview
    updatePreview();
    
    // Save state
    saveState();
}

// Download config
function downloadConfig() {
    const config = generateConfig();
    const blob = new Blob([config], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'config.jsonc';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Close module modal
function closeModuleModal() {
    const modal = document.getElementById('module-modal');
    if (modal) {
        modal.style.display = 'none';
    }
    state.currentModulePosition = null;
    state.currentModuleConfig = null;
}

// Save state to localStorage
function saveState() {
    try {
        localStorage.setItem('waybar-maker-state', JSON.stringify(state));
    } catch (e) {
        console.error('Failed to save state:', e);
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('module-modal');
    if (event.target === modal) {
        closeModuleModal();
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);
