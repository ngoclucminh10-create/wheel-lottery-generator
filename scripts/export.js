// 导出功能模块
class WheelExporter {
    constructor() {
        this.init();
    }

    // 初始化导出器
    init() {
        // 监听保存到本地事件
        document.addEventListener('saveToLocal', (e) => {
            this.exportHTML(e.detail.config, e.detail.theme);
        });
    }

    // 导出HTML文件
    async exportHTML(config, theme) {
        try {
            // 生成HTML内容
            const htmlContent = this.generateHTML(config, theme);

            // 创建下载链接
            const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
            const url = URL.createObjectURL(blob);

            // 创建下载链接
            const link = document.createElement('a');
            link.href = url;
            link.download = this.getFileName(config.title);

            // 触发下载
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // 清理URL对象
            URL.revokeObjectURL(url);

            // 显示成功消息
            this.showSuccessMessage('文件已成功下载到本地！');

        } catch (error) {
            console.error('导出失败:', error);
            this.showErrorMessage('导出失败，请重试！');
        }
    }

    // 生成HTML内容
    generateHTML(config, theme) {
        const inlineCSS = this.generateInlineCSS(theme);
        const inlineJS = this.generateInlineJS(config, theme);

        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.escapeHtml(config.title)}</title>
    <style>
        ${inlineCSS}
    </style>
</head>
<body>
    <div class="game-container">
        <h1 class="game-title">${this.escapeHtml(config.title)}</h1>
        <div class="wheel-container">
            <canvas id="wheel-canvas"></canvas>
            <div class="wheel-pointer"></div>
        </div>
        <div class="game-controls">
            <button id="spin-button" class="btn btn-primary btn-large">开始</button>
        </div>
    </div>

    <!-- 结果弹窗 -->
    <div id="result-modal" class="result-modal hidden">
        <div class="result-content">
            <h3>恭喜！结果是：</h3>
            <p id="result-text" class="result-text"></p>
            <button id="play-again" class="btn btn-primary">再玩一次</button>
        </div>
    </div>

    <script>
        ${inlineJS}
    </script>
</body>
</html>`;
    }

    // 生成内联CSS
    generateInlineCSS(theme) {
        return `
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: linear-gradient(135deg, ${theme.backgroundColor} 0%, ${this.lightenColor(theme.backgroundColor, 20)} 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }

            .game-container {
                text-align: center;
                max-width: 500px;
                width: 100%;
            }

            .game-title {
                font-size: 2rem;
                margin-bottom: 30px;
                font-weight: 700;
                transition: color 0.3s ease, text-shadow 0.3s ease;
            }

            .wheel-container {
                position: relative;
                margin: 30px auto;
                width: 300px;
                height: 300px;
            }

            #wheel-canvas {
                width: 100%;
                height: 100%;
                border-radius: 50%;
                box-shadow: 0 8px 32px rgba(0,0,0,0.2);
            }

            .wheel-pointer {
                position: absolute;
                top: -20px;
                left: 50%;
                transform: translateX(-50%);
                width: 0;
                height: 0;
                border-left: 20px solid transparent;
                border-right: 20px solid transparent;
                border-top: 40px solid ${theme.pointerColor};
                z-index: 10;
                filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
            }

            .game-controls {
                margin: 30px 0;
            }

            .btn {
                padding: 16px 32px;
                border: none;
                border-radius: 8px;
                font-size: 1.1rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                background-color: ${theme.pointerColor};
                color: white;
                min-height: 44px;
            }

            .btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            }

            .btn:active {
                transform: translateY(0);
            }

            .btn:disabled {
                opacity: 0.6;
                cursor: not-allowed;
                transform: none;
            }

            .result-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0,0,0,0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
            }

            .result-modal.hidden {
                display: none;
            }

            .result-content {
                background: white;
                border-radius: 12px;
                padding: 40px;
                text-align: center;
                max-width: 400px;
                width: 90%;
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
            }

            .result-content h3 {
                color: #27ae60;
                margin-bottom: 20px;
                font-size: 1.3rem;
            }

            .result-text {
                font-size: 1.5rem;
                font-weight: 700;
                color: #2c3e50;
                margin-bottom: 30px;
            }

            @media (max-width: 480px) {
                .wheel-container {
                    width: 250px;
                    height: 250px;
                }

                .game-title {
                    font-size: 1.5rem;
                }

                .btn {
                    padding: 14px 28px;
                    font-size: 1rem;
                }
            }
        `;
    }

    // 生成内联JavaScript
    generateInlineJS(config, theme) {
        const configJSON = JSON.stringify(config);
        const themeJSON = JSON.stringify(theme);

        return `
            // 配置数据
            const wheelConfig = ${configJSON};
            const wheelTheme = ${themeJSON};

            // 转盘渲染器（简化版）
            class WheelRenderer {
                constructor(canvas) {
                    this.canvas = canvas;
                    this.ctx = canvas.getContext('2d');
                    this.rotation = 0;
                    this.isSpinning = false;
                    this.setupHighDPI();
                }

                setupHighDPI() {
                    const dpr = window.devicePixelRatio || 1;
                    const rect = this.canvas.getBoundingClientRect();
                    this.canvas.width = rect.width * dpr;
                    this.canvas.height = rect.height * dpr;
                    this.ctx.scale(dpr, dpr);
                    this.canvas.style.width = rect.width + 'px';
                    this.canvas.style.height = rect.height + 'px';
                }

                calculateSectors() {
                    const sectors = [];
                    let currentAngle = -Math.PI / 2;

                    wheelConfig.options.forEach((option, index) => {
                        const angleSize = (option.weight / wheelConfig.totalWeight) * 2 * Math.PI;
                        const color = wheelTheme.colors[index % wheelTheme.colors.length];

                        sectors.push({
                            name: option.name,
                            startAngle: currentAngle,
                            endAngle: currentAngle + angleSize,
                            color: color,
                            midAngle: currentAngle + angleSize / 2
                        });

                        currentAngle += angleSize;
                    });

                    return sectors;
                }

                draw() {
                    const rect = this.canvas.getBoundingClientRect();
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    const radius = Math.min(centerX, centerY) - 10;

                    this.ctx.clearRect(0, 0, rect.width, rect.height);

                    // 背景
                    this.ctx.fillStyle = wheelTheme.backgroundColor || '#2c3e50';
                    this.ctx.beginPath();
                    this.ctx.arc(centerX, centerY, radius + 10, 0, 2 * Math.PI);
                    this.ctx.fill();

                    this.ctx.save();
                    this.ctx.translate(centerX, centerY);
                    this.ctx.rotate(this.rotation);
                    this.ctx.translate(-centerX, -centerY);

                    const sectors = this.calculateSectors();

                    sectors.forEach(sector => {
                        // 扇区
                        this.ctx.beginPath();
                        this.ctx.moveTo(centerX, centerY);
                        this.ctx.arc(centerX, centerY, radius, sector.startAngle, sector.endAngle);
                        this.ctx.closePath();
                        this.ctx.fillStyle = sector.color;
                        this.ctx.fill();
                        this.ctx.strokeStyle = '#ffffff';
                        this.ctx.lineWidth = 2;
                        this.ctx.stroke();

                        // 文字
                        const textRadius = radius * 0.7;
                        const textX = centerX + Math.cos(sector.midAngle) * textRadius;
                        const textY = centerY + Math.sin(sector.midAngle) * textRadius;

                        this.ctx.fillStyle = wheelTheme.textColor || '#ffffff';
                        this.ctx.font = 'bold 14px Arial';
                        this.ctx.textAlign = 'center';
                        this.ctx.textBaseline = 'middle';
                        this.ctx.shadowColor = 'rgba(0,0,0,0.5)';
                        this.ctx.shadowBlur = 3;
                        this.ctx.shadowOffsetX = 1;
                        this.ctx.shadowOffsetY = 1;

                        this.ctx.save();
                        this.ctx.translate(textX, textY);
                        let rotation = sector.midAngle;
                        if (rotation > Math.PI / 2 && rotation < 3 * Math.PI / 2) {
                            rotation += Math.PI;
                        }
                        this.ctx.rotate(rotation);
                        this.ctx.fillText(sector.name, 0, 0);
                        this.ctx.restore();
                        this.ctx.shadowColor = 'transparent';
                    });

                    this.ctx.restore();

                    // 中心圆
                    this.ctx.beginPath();
                    this.ctx.arc(centerX, centerY, 25, 0, 2 * Math.PI);
                    this.ctx.fillStyle = '#ffffff';
                    this.ctx.fill();
                    this.ctx.strokeStyle = '#333333';
                    this.ctx.lineWidth = 2;
                    this.ctx.stroke();

                    this.ctx.beginPath();
                    this.ctx.arc(centerX, centerY, 15, 0, 2 * Math.PI);
                    this.ctx.fillStyle = '#333333';
                    this.ctx.fill();

                    return sectors;
                }

                rotate(angle) {
                    this.rotation = angle;
                    this.draw();
                }

                animateTo(targetRotation, duration = 4000) {
                    // 防止重复动画
                    if (this.isSpinning) {
                        return;
                    }

                    // 标准化当前旋转角度到 0-2π 范围
                    const currentRotation = this.rotation % (2 * Math.PI);
                    if (currentRotation < 0) {
                        this.rotation += 2 * Math.PI;
                    }

                    // 标准化目标角度到 0-2π 范围
                    let normalizedTarget = targetRotation % (2 * Math.PI);
                    if (normalizedTarget < 0) {
                        normalizedTarget += 2 * Math.PI;
                    }

                    // 计算需要旋转的角度（确保总是顺时针）
                    let rotationAngle = normalizedTarget - this.rotation;
                    if (rotationAngle <= 0) {
                        rotationAngle += 2 * Math.PI;
                    }

                    // 添加基础旋转圈数（3-5圈）确保足够的旋转效果
                    const baseRotations = 3 + Math.floor(Math.random() * 3);
                    rotationAngle += baseRotations * 2 * Math.PI;

                    const startRotation = this.rotation;
                    const finalRotation = this.rotation + rotationAngle;
                    const startTime = performance.now();

                    this.isSpinning = true;

                    const animate = (currentTime) => {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);

                        // 使用缓动函数
                        const easeProgress = 1 - Math.pow(1 - progress, 3);

                        // 计算当前旋转角度
                        this.rotation = startRotation + rotationAngle * easeProgress;
                        this.draw();

                        if (progress < 1) {
                            requestAnimationFrame(animate);
                        } else {
                            // 动画完成，标准化旋转角度到 0-2π 范围
                            this.rotation = finalRotation % (2 * Math.PI);
                            if (this.rotation < 0) {
                                this.rotation += 2 * Math.PI;
                            }
                            this.isSpinning = false;

                            // 触发完成事件并显示结果
                            const result = this.checkResult(this.rotation);
                            showResult(result);
                        }
                    };

                    requestAnimationFrame(animate);
                }

                checkResult(rotation) {
                    const sectors = this.calculateSectors();
                    const pointerAngle = (-Math.PI / 2 - rotation) % (2 * Math.PI);

                    if (pointerAngle < 0) {
                        return this.checkResult(rotation - 2 * Math.PI);
                    }

                    for (const sector of sectors) {
                        let startAngle = sector.startAngle % (2 * Math.PI);
                        let endAngle = sector.endAngle % (2 * Math.PI);

                        if (startAngle < 0) startAngle += 2 * Math.PI;
                        if (endAngle < 0) endAngle += 2 * Math.PI;

                        if (pointerAngle >= startAngle && pointerAngle < endAngle) {
                            return sector.name;
                        }

                        if (startAngle > endAngle) {
                            if (pointerAngle >= startAngle || pointerAngle < endAngle) {
                                return sector.name;
                            }
                        }
                    }

                    return sectors[0].name;
                }
            }

            // 初始化游戏
            let wheelRenderer;
            let isSpinning = false;

            function initGame() {
                const canvas = document.getElementById('wheel-canvas');
                const spinButton = document.getElementById('spin-button');
                const playAgainBtn = document.getElementById('play-again');
                const gameTitle = document.getElementById('game-title');

                // 设置标题颜色以确保良好的对比度
                if (gameTitle) {
                    const titleColor = getOptimalTextColor(wheelTheme.backgroundColor);
                    const textShadow = getTextShadow(wheelTheme.backgroundColor);
                    gameTitle.style.color = titleColor;
                    gameTitle.style.textShadow = textShadow;
                }

                if (canvas) {
                    wheelRenderer = new WheelRenderer(canvas);
                    wheelRenderer.draw();
                }

                if (spinButton) {
                    spinButton.addEventListener('click', startSpin);
                }

                if (playAgainBtn) {
                    playAgainBtn.addEventListener('click', hideResult);
                }
            }

            function startSpin() {
                // 检查状态
                if (!wheelRenderer) {
                    console.log('无法开始旋转：转盘未初始化');
                    return;
                }

                if (isSpinning) {
                    console.log('无法开始旋转：正在旋转中');
                    return;
                }

                if (wheelRenderer.isSpinning) {
                    console.log('无法开始旋转：渲染器正在旋转中');
                    return;
                }

                // 设置状态
                isSpinning = true;
                console.log('开始旋转...');

                // 确保按钮状态正确
                const spinButton = document.getElementById('spin-button');
                if (spinButton) {
                    spinButton.disabled = true;
                    spinButton.textContent = '旋转中...';
                    console.log('开始按钮已禁用');
                }

                // 生成随机目标角度（0-2π）
                const targetRotation = Math.random() * 2 * Math.PI;
                console.log('目标旋转角度:', targetRotation);

                // 开始动画 - 使用固定的持续时间确保一致性
                const duration = 4000; // 固定4秒确保稳定的旋转速度
                wheelRenderer.animateTo(targetRotation, duration);
            }

            function showResult(result) {
                isSpinning = false;

                // 启用开始按钮
                const spinButton = document.getElementById('spin-button');
                if (spinButton) {
                    spinButton.disabled = false;
                    spinButton.textContent = '开始';
                }

                // 显示结果
                const resultText = document.getElementById('result-text');
                const resultModal = document.getElementById('result-modal');

                if (resultText) {
                    resultText.textContent = result;
                }

                if (resultModal) {
                    resultModal.classList.remove('hidden');
                }
            }

            function hideResult() {
                console.log('隐藏结果，重置游戏状态'); // 调试日志

                const resultModal = document.getElementById('result-modal');
                if (resultModal) {
                    resultModal.classList.add('hidden');
                }

                // 重置转盘状态（保持当前位置）
                if (wheelRenderer) {
                    wheelRenderer.isSpinning = false;
                    wheelRenderer.draw();
                    console.log('转盘状态已重置，保持当前位置');
                }

                // 重置开始按钮
                const spinButton = document.getElementById('spin-button');
                if (spinButton) {
                    spinButton.disabled = false;
                    spinButton.textContent = '开始';
                    console.log('开始按钮已重置');
                }

                // 重置游戏状态
                isSpinning = false;
                console.log('游戏状态已完全重置，可以开始新一轮');
            }

            // 根据背景颜色获取最佳文本颜色
            function getOptimalTextColor(backgroundColor) {
                // 将十六进制颜色转换为RGB
                const rgb = hexToRgb(backgroundColor);

                // 计算亮度
                const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;

                // 根据亮度选择合适的文本颜色
                if (brightness > 128) {
                    // 背景较亮，使用深色文字
                    return '#1a1a1a';
                } else {
                    // 背景较暗，使用白色文字
                    return '#ffffff';
                }
            }

            // 获取文字阴影以增强可读性
            function getTextShadow(backgroundColor) {
                const rgb = hexToRgb(backgroundColor);
                const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;

                if (brightness > 128) {
                    // 浅色背景，使用深色阴影
                    return '0 2px 4px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.2)';
                } else {
                    // 深色背景，使用浅色阴影
                    return '0 2px 4px rgba(255, 255, 255, 0.3), 0 1px 2px rgba(255, 255, 255, 0.2)';
                }
            }

            // 十六进制颜色转RGB
            function hexToRgb(hex) {
                // 移除可能的#前缀
                hex = hex.replace('#', '');

                // 解析RGB值
                const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                return result ? {
                    r: parseInt(result[1], 16),
                    g: parseInt(result[2], 16),
                    b: parseInt(result[3], 16)
                } : { r: 0, g: 0, b: 0 };
            }

            // 页面加载完成后初始化
            document.addEventListener('DOMContentLoaded', initGame);
        `;
    }

    // 获取文件名
    getFileName(title) {
        const sanitizedTitle = title.trim().replace(/[<>:"/\\|?*]/g, '_');
        return sanitizedTitle ? `${sanitizedTitle}.html` : '转盘游戏.html';
    }

    // 转义HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 颜色变亮
    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255))
            .toString(16).slice(1);
    }

    // 显示成功消息
    showSuccessMessage(message) {
        // 创建成功提示
        const alert = document.createElement('div');
        alert.className = 'alert alert-success';
        alert.textContent = message;
        alert.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #27ae60;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 3000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(alert);

        // 3秒后自动移除
        setTimeout(() => {
            if (alert.parentNode) {
                alert.parentNode.removeChild(alert);
            }
        }, 3000);
    }

    // 显示错误消息
    showErrorMessage(message) {
        // 创建错误提示
        const alert = document.createElement('div');
        alert.className = 'alert alert-error';
        alert.textContent = message;
        alert.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #e74c3c;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 3000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(alert);

        // 5秒后自动移除
        setTimeout(() => {
            if (alert.parentNode) {
                alert.parentNode.removeChild(alert);
            }
        }, 5000);
    }
}

// 全局导出器实例
let wheelExporter;

// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    wheelExporter = new WheelExporter();
});

// 导出导出器
window.WheelExporter = WheelExporter;