// 应用程序入口点
class WheelApp {
    constructor() {
        this.wheelGame = null;
        this.isInitialized = false;
        this.init();
    }

    // 初始化应用程序
    async init() {
        try {
            // 等待DOM加载完成
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }

            // 初始化各个模块
            this.initializeModules();

            // 设置全局错误处理
            this.setupErrorHandling();

            // 设置性能监控
            this.setupPerformanceMonitoring();

            // 标记为已初始化
            this.isInitialized = true;

            console.log('转盘应用初始化完成');

        } catch (error) {
            console.error('应用程序初始化失败:', error);
            this.showInitializationError(error);
        }
    }

    // 初始化各个模块
    initializeModules() {
        // 初始化游戏控制器
        this.wheelGame = new WheelGame();

        // 设置主题预览（如果需要）
        this.setupThemePreview();

        // 设置快捷键支持
        this.setupKeyboardShortcuts();

        // 设置本地存储支持
        this.setupLocalStorage();
    }

    // 设置主题预览
    setupThemePreview() {
        const themeSelect = document.getElementById('theme-select');
        if (!themeSelect) return;

        // 当主题改变时，提供视觉反馈
        themeSelect.addEventListener('change', (e) => {
            const themeId = e.target.value;
            this.showThemePreview(themeId);
        });
    }

    // 显示主题预览
    showThemePreview(themeId) {
        // 这里可以添加主题预览功能
        // 例如：显示颜色样本、预览效果等
        console.log(`主题预览: ${themeId}`);
    }

    // 设置键盘快捷键
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter: 生成转盘
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                const generateBtn = document.getElementById('generate-wheel');
                if (generateBtn && !generateBtn.disabled) {
                    generateBtn.click();
                }
            }

            // Ctrl/Cmd + S: 保存到本地（在预览模式下）
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                const saveBtn = document.getElementById('save-button');
                if (saveBtn && !saveBtn.disabled) {
                    saveBtn.click();
                }
            }

            // Escape: 关闭模态窗口
            if (e.key === 'Escape') {
                const modal = document.getElementById('preview-modal');
                if (modal && !modal.classList.contains('hidden')) {
                    const closeBtn = document.getElementById('close-modal');
                    if (closeBtn) {
                        closeBtn.click();
                    }
                }

                const resultModal = document.getElementById('result-modal');
                if (resultModal && !resultModal.classList.contains('hidden')) {
                    const playAgainBtn = document.getElementById('play-again');
                    if (playAgainBtn) {
                        playAgainBtn.click();
                    }
                }
            }
        });
    }

    // 设置本地存储
    setupLocalStorage() {
        // 加载保存的配置
        this.loadSavedConfig();

        // 监听配置变化并自动保存
        document.addEventListener('generateWheel', (e) => {
            this.saveConfig(e.detail.config);
        });
    }

    // 保存配置到本地存储
    saveConfig(config) {
        try {
            localStorage.setItem('wheelConfig', JSON.stringify(config));
        } catch (error) {
            console.warn('保存配置失败:', error);
        }
    }

    // 加载保存的配置
    loadSavedConfig() {
        try {
            const savedConfig = localStorage.getItem('wheelConfig');
            if (savedConfig) {
                const config = JSON.parse(savedConfig);

                // 延迟恢复配置，确保所有模块都已初始化
                setTimeout(() => {
                    if (window.wheelConfig) {
                        window.wheelConfig.setConfig(config);
                    }
                }, 100);
            }
        } catch (error) {
            console.warn('加载保存的配置失败:', error);
        }
    }

    // 设置全局错误处理
    setupErrorHandling() {
        // 捕获未处理的Promise拒绝
        window.addEventListener('unhandledrejection', (e) => {
            console.error('未处理的Promise拒绝:', e.reason);
            this.showGlobalError('发生了一个未预期的错误，请刷新页面重试');
            e.preventDefault();
        });

        // 捕获全局错误
        window.addEventListener('error', (e) => {
            console.error('全局错误:', e.error);
            this.showGlobalError('发生了一个错误，请刷新页面重试');
        });
    }

    // 设置性能监控
    setupPerformanceMonitoring() {
        // 监控页面加载性能
        window.addEventListener('load', () => {
            const loadTime = performance.now();
            console.log(`页面加载时间: ${loadTime.toFixed(2)}ms`);

            // 如果加载时间过长，显示警告
            if (loadTime > 3000) {
                console.warn('页面加载时间较长，建议优化性能');
            }
        });

        // 监控内存使用（如果浏览器支持）
        if (performance.memory) {
            setInterval(() => {
                const memory = performance.memory;
                console.log(`内存使用: ${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`);
            }, 30000); // 每30秒检查一次
        }
    }

    // 显示全局错误消息
    showGlobalError(message) {
        const errorElement = document.createElement('div');
        errorElement.className = 'global-error';
        errorElement.innerHTML = `
            <div class="error-content">
                <h3>出现错误</h3>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="location.reload()">刷新页面</button>
            </div>
        `;

        errorElement.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
        `;

        errorElement.querySelector('.error-content').style.cssText = `
            text-align: center;
            padding: 40px;
            background: white;
            color: #333;
            border-radius: 12px;
            max-width: 400px;
        `;

        document.body.appendChild(errorElement);
    }

    // 显示初始化错误
    showInitializationError(error) {
        console.error('初始化错误:', error);

        const errorDiv = document.createElement('div');
        errorDiv.innerHTML = `
            <div style="padding: 20px; background: #f8d7da; color: #721c24; border-radius: 8px; margin: 20px;">
                <h3>应用程序初始化失败</h3>
                <p>请检查浏览器控制台获取详细错误信息</p>
                <button onclick="location.reload()" style="padding: 10px 20px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">重新加载</button>
            </div>
        `;

        document.body.prepend(errorDiv);
    }

    // 获取应用程序状态
    getAppState() {
        return {
            isInitialized: this.isInitialized,
            wheelGame: this.wheelGame ? this.wheelGame.getState() : null,
            config: window.wheelConfig ? window.wheelConfig.getConfig() : null
        };
    }

    // 重置应用程序
    reset() {
        if (this.wheelGame) {
            this.wheelGame.reset();
        }

        // 清除本地存储
        localStorage.removeItem('wheelConfig');

        // 刷新页面
        location.reload();
    }
}

// 创建应用程序实例
let wheelApp;

// 启动应用程序
document.addEventListener('DOMContentLoaded', async () => {
    try {
        wheelApp = new WheelApp();

        // 将应用程序实例添加到全局作用域（用于调试）
        window.wheelApp = wheelApp;

    } catch (error) {
        console.error('启动应用程序失败:', error);
    }
});

// 导出应用程序类
window.WheelApp = WheelApp;