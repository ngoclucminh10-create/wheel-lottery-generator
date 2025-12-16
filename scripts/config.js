// 配置管理模块
class WheelConfig {
    constructor() {
        this.config = {
            title: '',
            options: [
                { name: '选项1', weight: 1 },
                { name: '选项2', weight: 1 }
            ],
            theme: 'classic'
        };

        // 直接嵌入主题数据，避免CORS问题
        this.themes = [
            {
                "id": "classic",
                "name": "经典红黄",
                "description": "传统转盘的经典配色",
                "backgroundColor": "#2c3e50",
                "textColor": "#ffffff",
                "pointerColor": "#e74c3c",
                "colors": [
                    "#FF6B6B",
                    "#4ECDC4",
                    "#45B7D1",
                    "#96CEB4",
                    "#FFEAA7",
                    "#DDA0DD",
                    "#98D8C8",
                    "#FFB6C1"
                ]
            },
            {
                "id": "minimal",
                "name": "冷淡极简",
                "description": "简约现代的黑白灰配色",
                "backgroundColor": "#34495e",
                "textColor": "#ffffff",
                "pointerColor": "#95a5a6",
                "colors": [
                    "#34495e",
                    "#7f8c8d",
                    "#95a5a6",
                    "#bdc3c7",
                    "#ecf0f1",
                    "#2c3e50",
                    "#16a085",
                    "#27ae60"
                ]
            },
            {
                "id": "neon",
                "name": "赛博霓虹",
                "description": "充满未来感的霓虹色彩",
                "backgroundColor": "#0a0e27",
                "textColor": "#ffffff",
                "pointerColor": "#ff006e",
                "colors": [
                    "#ff006e",
                    "#fb5607",
                    "#ffbe0b",
                    "#8338ec",
                    "#3a86ff",
                    "#06ffa5",
                    "#ff4365",
                    "#00d9ff"
                ]
            },
            {
                "id": "pastel",
                "name": "马卡龙",
                "description": "温柔的马卡龙色系",
                "backgroundColor": "#f8f9fa",
                "textColor": "#495057",
                "pointerColor": "#e91e63",
                "colors": [
                    "#ffc2d1",
                    "#ffb3c1",
                    "#ff8fab",
                    "#fb6f92",
                    "#ff4d6d",
                    "#c9ada7",
                    "#f2cc8f",
                    "#81b29a"
                ]
            },
            {
                "id": "ocean",
                "name": "海洋深蓝",
                "description": "深邃宁静的海洋色调",
                "backgroundColor": "#1e3a8a",
                "textColor": "#ffffff",
                "pointerColor": "#fbbf24",
                "colors": [
                    "#1e3a8a",
                    "#1e40af",
                    "#2563eb",
                    "#3b82f6",
                    "#60a5fa",
                    "#93c5fd",
                    "#0284c7",
                    "#0891b2"
                ]
            },
            {
                "id": "forest",
                "name": "森林绿意",
                "description": "清新自然的森林色彩",
                "backgroundColor": "#14532d",
                "textColor": "#ffffff",
                "pointerColor": "#facc15",
                "colors": [
                    "#14532d",
                    "#166534",
                    "#15803d",
                    "#16a34a",
                    "#22c55e",
                    "#4ade80",
                    "#84cc16",
                    "#a3e635"
                ]
            },
            {
                "id": "sunset",
                "name": "夕阳余晖",
                "description": "温暖的夕阳渐变色彩",
                "backgroundColor": "#431407",
                "textColor": "#ffffff",
                "pointerColor": "#fde047",
                "colors": [
                    "#dc2626",
                    "#ea580c",
                    "#f97316",
                    "#fb923c",
                    "#fbbf24",
                    "#fde047",
                    "#fef08a",
                    "#fef3c7"
                ]
            },
            {
                "id": "candy",
                "name": "糖果世界",
                "description": "活泼可爱的糖果色彩",
                "backgroundColor": "#be185d",
                "textColor": "#ffffff",
                "pointerColor": "#10b981",
                "colors": [
                    "#ec4899",
                    "#f472b6",
                    "#f9a8d4",
                    "#fbcfe8",
                    "#a78bfa",
                    "#c4b5fd",
                    "#ddd6fe",
                    "#ede9fe"
                ]
            }
        ];

        this.init();
    }

    // 初始化配置界面
    init() {
        this.bindEvents();
        this.renderOptions();
        this.renderThemes();
    }

    // 绑定事件
    bindEvents() {
        // 标题输入
        const titleInput = document.getElementById('wheel-title');
        titleInput.addEventListener('input', (e) => {
            this.config.title = e.target.value;
        });

        // 添加选项
        document.getElementById('add-option').addEventListener('click', () => {
            this.addOption();
        });

        // 平均权重
        document.getElementById('average-weights').addEventListener('click', () => {
            this.averageWeights();
        });

        // 主题选择
        const themeSelect = document.getElementById('theme-select');
        themeSelect.addEventListener('change', (e) => {
            this.config.theme = e.target.value;
            this.showThemePreview(e.target.value);
            this.updatePreviewTheme(e.target.value);
        });

        // 生成转盘
        document.getElementById('generate-wheel').addEventListener('click', () => {
            this.generateWheel();
        });
    }

    // 渲染选项列表
    renderOptions() {
        const container = document.getElementById('options-container');
        container.innerHTML = '';

        this.config.options.forEach((option, index) => {
            const optionElement = this.createOptionElement(option, index);
            container.appendChild(optionElement);
        });
    }

    // 创建选项元素
    createOptionElement(option, index) {
        const div = document.createElement('div');
        div.className = 'option-item';
        div.innerHTML = `
            <div class="option-number">${index + 1}</div>
            <input type="text"
                   placeholder="输入选项名称"
                   value="${option.name}"
                   data-index="${index}"
                   class="option-name">
            <input type="number"
                   placeholder="权重"
                   value="${option.weight}"
                   min="1"
                   max="999"
                   data-index="${index}"
                   class="option-weight">
            <button class="btn-remove" data-index="${index}">删除</button>
        `;

        // 绑定选项事件
        const nameInput = div.querySelector('.option-name');
        const weightInput = div.querySelector('.option-weight');
        const removeBtn = div.querySelector('.btn-remove');

        nameInput.addEventListener('input', (e) => {
            this.updateOption(index, 'name', e.target.value);
        });

        weightInput.addEventListener('input', (e) => {
            const weight = parseInt(e.target.value) || 1;
            this.updateOption(index, 'weight', Math.max(1, weight));
        });

        removeBtn.addEventListener('click', () => {
            this.removeOption(index);
        });

        return div;
    }

    // 添加新选项
    addOption() {
        if (this.config.options.length >= 20) {
            alert('最多支持20个选项，以保证视觉效果');
            return;
        }

        const newOption = {
            name: `选项${this.config.options.length + 1}`,
            weight: 1
        };

        this.config.options.push(newOption);
        this.renderOptions();
    }

    // 删除选项
    removeOption(index) {
        if (this.config.options.length <= 2) {
            alert('至少需要保留2个选项');
            return;
        }

        this.config.options.splice(index, 1);
        this.renderOptions();
    }

    // 更新选项
    updateOption(index, field, value) {
        if (this.config.options[index]) {
            this.config.options[index][field] = value;
        }
    }

    // 平均权重
    averageWeights() {
        this.config.options.forEach(option => {
            option.weight = 1;
        });
        this.renderOptions();
    }

    // 渲染主题选择器
    renderThemes() {
        const themeSelect = document.getElementById('theme-select');
        if (!themeSelect) return;

        themeSelect.innerHTML = '';

        if (!this.themes || this.themes.length === 0) {
            const option = document.createElement('option');
            option.value = 'classic';
            option.textContent = '加载中...';
            themeSelect.appendChild(option);
            return;
        }

        this.themes.forEach(theme => {
            const option = document.createElement('option');
            option.value = theme.id;
            option.textContent = theme.name;
            if (theme.id === this.config.theme) {
                option.selected = true;
            }
            themeSelect.appendChild(option);
        });

        // 显示当前主题预览
        this.showThemePreview(this.config.theme);
    }

    // 显示主题预览
    showThemePreview(themeId) {
        const preview = document.getElementById('theme-preview');
        if (!preview) return;

        const theme = this.themes.find(t => t.id === themeId);
        if (!theme) return;

        preview.innerHTML = '';

        // 显示主题描述
        const desc = document.createElement('div');
        desc.style.cssText = 'width: 100%; margin-bottom: 8px; font-size: 0.9rem; color: #6c757d;';
        desc.textContent = theme.description || theme.name;
        preview.appendChild(desc);

        // 显示颜色预览
        theme.colors.forEach(color => {
            const colorDiv = document.createElement('div');
            colorDiv.className = 'theme-color';
            colorDiv.style.backgroundColor = color;
            colorDiv.setAttribute('data-color', color);
            preview.appendChild(colorDiv);
        });
    }

    // 验证配置
    validateConfig() {
        const errors = [];

        if (!this.config.title.trim()) {
            errors.push('请输入转盘标题');
        }

        const validOptions = this.config.options.filter(option =>
            option.name.trim() !== ''
        );

        if (validOptions.length < 2) {
            errors.push('至少需要2个有效选项');
        }

        if (errors.length > 0) {
            alert(errors.join('\\n'));
            return false;
        }

        // 过滤掉空选项
        this.config.options = validOptions;
        return true;
    }

    // 计算总权重
    calculateTotalWeight() {
        return this.config.options.reduce((sum, option) => sum + option.weight, 0);
    }

    // 生成转盘
    generateWheel() {
        if (!this.validateConfig()) {
            return;
        }

        // 计算总权重
        this.config.totalWeight = this.calculateTotalWeight();

        // 获取选中的主题
        const selectedTheme = this.themes.find(theme => theme.id === this.config.theme);

        // 触发预览事件
        const event = new CustomEvent('generateWheel', {
            detail: {
                config: this.config,
                theme: selectedTheme
            }
        });
        document.dispatchEvent(event);
    }

    // 实时更新预览主题
    updatePreviewTheme(themeId) {
        const theme = this.themes.find(t => t.id === themeId);
        if (!theme) return;

        // 如果预览模态窗口是打开的，实时更新主题
        const modal = document.getElementById('preview-modal');
        if (modal && !modal.classList.contains('hidden')) {
            const event = new CustomEvent('themeChanged', {
                detail: { theme }
            });
            document.dispatchEvent(event);
        }
    }

    // 获取当前配置
    getConfig() {
        return {
            ...this.config,
            totalWeight: this.calculateTotalWeight()
        };
    }

    // 设置配置
    setConfig(config) {
        this.config = { ...this.config, ...config };
        this.renderOptions();

        // 更新UI
        document.getElementById('wheel-title').value = this.config.title;
        document.getElementById('theme-select').value = this.config.theme;
    }
}

// 全局配置实例
let wheelConfig;

// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    wheelConfig = new WheelConfig();
    window.wheelConfig = wheelConfig; // 添加到全局作用域
});

// 导出配置管理器和全局实例
window.WheelConfig = WheelConfig;