// 游戏逻辑控制器
class WheelGame {
    constructor() {
        this.wheelRenderer = null;
        this.config = null;
        this.theme = null;
        this.isSpinning = false;
        this.spinButton = null;
        this.resultModal = null;
        this.init();
    }

    // 初始化游戏
    init() {
        // 获取DOM元素
        this.spinButton = document.getElementById('spin-button');
        this.resultModal = document.getElementById('result-modal');
        this.resultText = document.getElementById('result-text');
        this.playAgainBtn = document.getElementById('play-again');

        // 绑定事件
        this.bindEvents();

        // 监听生成转盘事件
        document.addEventListener('generateWheel', (e) => {
            this.setupWheel(e.detail.config, e.detail.theme);
        });

        // 监听主题变化事件
        document.addEventListener('themeChanged', (e) => {
            if (this.wheelRenderer) {
                this.theme = e.detail.theme;
                this.applyThemeToBackground(e.detail.theme);
            }
        });

        // 监听模态窗口显示事件
        document.addEventListener('modalShown', () => {
            this.initializeWheel();
        });
    }

    // 绑定事件
    bindEvents() {
        // 再玩一次按钮 - 使用事件委托确保按钮正确绑定
        document.addEventListener('click', (e) => {
            if (e.target && e.target.id === 'play-again') {
                this.hideResult();
            }
        });

        // 监听转盘旋转完成事件
        document.addEventListener('spinComplete', (e) => {
            this.onSpinComplete(e.detail.result);
        });

        // 监听窗口大小变化
        window.addEventListener('resize', () => {
            if (this.wheelRenderer) {
                this.wheelRenderer.resize();
            }
        });
    }

    // 绑定开始按钮事件（在初始化转盘后调用）
    bindSpinButton() {
        // 开始按钮 - 动态绑定，避免重复
        this.spinButton = document.getElementById('spin-button');
        if (this.spinButton) {
            // 移除旧的事件监听器（如果存在）
            this.spinButton.replaceWith(this.spinButton.cloneNode(true));
            this.spinButton = document.getElementById('spin-button');

            // 添加新的事件监听器
            this.spinButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.startSpin();
            });
        }
    }

    // 设置转盘
    setupWheel(config, theme) {
        this.config = config;
        this.theme = theme;

        // 设置游戏标题
        const gameTitle = document.getElementById('game-title');
        if (gameTitle) {
            gameTitle.textContent = config.title;
        }

        // 实时应用主题到背景
        this.applyThemeToBackground(theme);
    }

    // 应用主题到背景
    applyThemeToBackground(theme) {
        const modalBody = document.querySelector('.modal-body');
        const gameContainer = document.querySelector('.game-container');
        const wheelPointer = document.querySelector('.wheel-pointer');
        const gameTitle = document.getElementById('game-title');

        if (modalBody) {
            modalBody.style.backgroundColor = theme.backgroundColor;
            modalBody.style.transition = 'background-color 0.3s ease';
        }

        if (gameContainer) {
            gameContainer.style.backgroundColor = 'transparent';
        }

        // 更新指针颜色
        if (wheelPointer) {
            wheelPointer.style.borderTopColor = theme.pointerColor;
            wheelPointer.style.transition = 'border-top-color 0.3s ease';
        }

        // 动态设置标题颜色以确保良好的对比度
        if (gameTitle) {
            const titleColor = this.getOptimalTextColor(theme.backgroundColor);
            gameTitle.style.color = titleColor;
            gameTitle.style.textShadow = this.getTextShadow(theme.backgroundColor);
            gameTitle.style.transition = 'color 0.3s ease, text-shadow 0.3s ease';
        }

        // 如果转盘已经初始化，重新渲染
        if (this.wheelRenderer) {
            this.wheelRenderer.setConfig(this.config, theme);
            this.wheelRenderer.draw();
        }
    }

    // 初始化转盘
    initializeWheel() {
        const canvas = document.getElementById('wheel-canvas');
        if (!canvas || !this.config || !this.theme) return;

        // 创建转盘渲染器
        this.wheelRenderer = new WheelRenderer(canvas);
        this.wheelRenderer.setConfig(this.config, this.theme);

        // 初始绘制
        this.wheelRenderer.draw();

        // 绑定开始按钮事件
        this.bindSpinButton();

        // 启用开始按钮
        if (this.spinButton) {
            this.spinButton.disabled = false;
            this.spinButton.textContent = '开始';
        }

        // 隐藏结果
        this.hideResult();
    }

    // 开始旋转
    startSpin() {
        // 检查状态
        if (!this.wheelRenderer) {
            console.log('无法开始旋转：转盘未初始化');
            return;
        }

        if (this.isSpinning) {
            console.log('无法开始旋转：正在旋转中');
            return;
        }

        if (this.wheelRenderer.isSpinning) {
            console.log('无法开始旋转：渲染器正在旋转中');
            return;
        }

        // 设置状态
        this.isSpinning = true;
        console.log('开始旋转...');

        // 确保按钮状态正确
        this.spinButton = document.getElementById('spin-button');
        if (this.spinButton) {
            this.spinButton.disabled = true;
            this.spinButton.textContent = '旋转中...';
            console.log('开始按钮已禁用');
        }

        // 生成随机目标角度
        const targetRotation = this.generateTargetRotation();
        console.log('目标旋转角度:', targetRotation);

        // 开始动画 - 使用固定的持续时间确保一致性
        const duration = 4000; // 固定4秒确保稳定的旋转速度
        this.wheelRenderer.animateTo(targetRotation, duration);
    }

    // 生成目标旋转角度
    generateTargetRotation() {
        // 生成随机目标角度（0-2π）
        return Math.random() * 2 * Math.PI;
    }

    // 旋转完成
    onSpinComplete(result) {
        this.isSpinning = false;

        // 启用开始按钮
        if (this.spinButton) {
            this.spinButton.disabled = false;
            this.spinButton.textContent = '开始';
        }

        // 显示结果
        this.showResult(result);
    }

    // 显示结果
    showResult(result) {
        if (this.resultText) {
            this.resultText.textContent = result;
        }

        if (this.resultModal) {
            this.resultModal.classList.remove('hidden');
        }

        // 触发结果显示事件
        const event = new CustomEvent('resultShown', {
            detail: { result }
        });
        document.dispatchEvent(event);
    }

    // 隐藏结果
    hideResult() {
        console.log('隐藏结果，重置游戏状态'); // 调试日志

        if (this.resultModal) {
            this.resultModal.classList.add('hidden');
        }

        // 重置转盘状态（保持当前位置）
        if (this.wheelRenderer) {
            this.wheelRenderer.isSpinning = false;
            this.wheelRenderer.draw();
            console.log('转盘状态已重置，保持当前位置');
        }

        // 重置开始按钮
        this.spinButton = document.getElementById('spin-button');
        if (this.spinButton) {
            this.spinButton.disabled = false;
            this.spinButton.textContent = '开始';
            console.log('开始按钮已重置');
        }

        // 重置游戏状态
        this.isSpinning = false;

        console.log('游戏状态已完全重置，可以开始新一轮');

        // 触发结果隐藏事件
        const event = new CustomEvent('resultHidden');
        document.dispatchEvent(event);
    }

    // 获取当前状态
    getState() {
        return {
            isSpinning: this.isSpinning,
            config: this.config,
            theme: this.theme
        };
    }

    // 根据背景颜色获取最佳文本颜色
    getOptimalTextColor(backgroundColor) {
        // 将十六进制颜色转换为RGB
        const rgb = this.hexToRgb(backgroundColor);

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
    getTextShadow(backgroundColor) {
        const rgb = this.hexToRgb(backgroundColor);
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
    hexToRgb(hex) {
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

    // 重置游戏
    reset() {
        this.isSpinning = false;
        this.config = null;
        this.theme = null;
        this.wheelRenderer = null;

        // 重置按钮状态
        if (this.spinButton) {
            this.spinButton.disabled = true;
            this.spinButton.textContent = '开始';
        }

        // 隐藏结果
        this.hideResult();
    }
}

// 物理引擎扩展
class WheelPhysics {
    constructor() {
        this.gravity = 9.8;
        this.friction = 0.985;
        this.initialVelocity = 0;
        this.currentVelocity = 0;
        this.angle = 0;
        this.targetAngle = 0;
        this.isSpinning = false;
    }

    // 开始旋转
    startSpin(targetAngle) {
        this.targetAngle = targetAngle;
        this.initialVelocity = 20 + Math.random() * 10; // 初始速度
        this.currentVelocity = this.initialVelocity;
        this.angle = 0;
        this.isSpinning = true;
    }

    // 更新物理状态
    update(deltaTime) {
        if (!this.isSpinning) return;

        // 应用摩擦力
        this.currentVelocity *= this.friction;

        // 更新角度
        this.angle += this.currentVelocity * deltaTime;

        // 检查是否停止
        if (Math.abs(this.currentVelocity) < 0.01) {
            this.isSpinning = false;
            this.angle = this.targetAngle;
        }

        return this.angle;
    }

    // 获取当前状态
    getState() {
        return {
            angle: this.angle,
            velocity: this.currentVelocity,
            isSpinning: this.isSpinning
        };
    }
}

// 全局游戏实例
let wheelGame;

// DOM加载完成后初始化游戏实例
document.addEventListener('DOMContentLoaded', () => {
    wheelGame = new WheelGame();
    window.wheelGame = wheelGame; // 添加到全局作用域
});

// 导出游戏控制器
window.WheelGame = WheelGame;
window.WheelPhysics = WheelPhysics;