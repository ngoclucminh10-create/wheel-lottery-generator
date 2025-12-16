// 模态窗口管理器
class ModalManager {
    constructor() {
        this.previewModal = null;
        this.closeModalBtn = null;
        this.closePreviewBtn = null;
        this.saveButton = null;
        this.currentConfig = null;
        this.currentTheme = null;
        this.init();
    }

    // 初始化模态窗口
    init() {
        // 获取DOM元素
        this.previewModal = document.getElementById('preview-modal');
        this.closeModalBtn = document.getElementById('close-modal');
        this.closePreviewBtn = document.getElementById('close-preview');
        this.saveButton = document.getElementById('save-button');

        // 绑定事件
        this.bindEvents();

        // 监听生成转盘事件
        document.addEventListener('generateWheel', (e) => {
            this.showPreview(e.detail.config, e.detail.theme);
        });

        // 监听ESC键关闭模态窗口
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isPreviewVisible()) {
                this.hidePreview();
            }
        });

        // 监听点击背景关闭模态窗口
        if (this.previewModal) {
            this.previewModal.addEventListener('click', (e) => {
                if (e.target === this.previewModal) {
                    this.hidePreview();
                }
            });
        }
    }

    // 绑定事件
    bindEvents() {
        // 关闭按钮
        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => {
                this.hidePreview();
            });
        }

        // 关闭预览按钮
        if (this.closePreviewBtn) {
            this.closePreviewBtn.addEventListener('click', () => {
                this.hidePreview();
            });
        }

        // 保存按钮
        if (this.saveButton) {
            this.saveButton.addEventListener('click', () => {
                this.saveToLocal();
            });
        }

        // 监听模态窗口显示/隐藏事件
        document.addEventListener('modalShown', () => {
            this.onModalShown();
        });

        document.addEventListener('modalHidden', () => {
            this.onModalHidden();
        });
    }

    // 显示预览模态窗口
    showPreview(config, theme) {
        this.currentConfig = config;
        this.currentTheme = theme;

        if (this.previewModal) {
            this.previewModal.classList.remove('hidden');

            // 设置模态窗口标题
            const modalTitle = document.getElementById('modal-title');
            if (modalTitle) {
                modalTitle.textContent = `${config.title} - 预览`;
            }

            // 触发模态窗口显示事件
            const event = new CustomEvent('modalShown', {
                detail: { config, theme }
            });
            document.dispatchEvent(event);

            // 防止背景滚动
            document.body.style.overflow = 'hidden';
        }
    }

    // 隐藏预览模态窗口
    hidePreview() {
        if (this.previewModal) {
            this.previewModal.classList.add('hidden');

            // 重置模态窗口背景色
            const modalBody = this.previewModal.querySelector('.modal-body');
            if (modalBody) {
                modalBody.style.backgroundColor = '';
            }

            // 触发模态窗口隐藏事件
            const event = new CustomEvent('modalHidden');
            document.dispatchEvent(event);

            // 恢复背景滚动
            document.body.style.overflow = '';
        }
    }

    // 检查预览是否可见
    isPreviewVisible() {
        return this.previewModal && !this.previewModal.classList.contains('hidden');
    }

    // 模态窗口显示时的处理
    onModalShown() {
        // 可以在这里添加模态窗口显示时的逻辑
        // 例如：初始化转盘、设置焦点等
    }

    // 模态窗口隐藏时的处理
    onModalHidden() {
        // 清理资源
        this.currentConfig = null;
        this.currentTheme = null;
    }

    // 保存到本地
    saveToLocal() {
        if (!this.currentConfig || !this.currentTheme) return;

        // 触发保存事件
        const event = new CustomEvent('saveToLocal', {
            detail: {
                config: this.currentConfig,
                theme: this.currentTheme
            }
        });
        document.dispatchEvent(event);
    }

    // 设置模态窗口内容
    setContent(content) {
        const modalBody = this.previewModal?.querySelector('.modal-body');
        if (modalBody) {
            modalBody.innerHTML = content;
        }
    }

    // 显示加载状态
    showLoading() {
        const loadingContent = `
            <div class="loading-container">
                <div class="loading-spinner"></div>
                <p>正在处理...</p>
            </div>
        `;
        this.setContent(loadingContent);
    }

    // 显示错误信息
    showError(message) {
        const errorContent = `
            <div class="error-container">
                <div class="error-icon">⚠️</div>
                <p class="error-message">${message}</p>
                <button class="btn btn-primary" onclick="modalManager.hidePreview()">确定</button>
            </div>
        `;
        this.setContent(errorContent);
    }

    // 显示成功信息
    showSuccess(message) {
        const successContent = `
            <div class="success-container">
                <div class="success-icon">✅</div>
                <p class="success-message">${message}</p>
                <button class="btn btn-primary" onclick="modalManager.hidePreview()">确定</button>
            </div>
        `;
        this.setContent(successContent);
    }

    // 动态调整模态窗口大小
    resize() {
        if (this.isPreviewVisible() && this.previewModal) {
            // 可以在这里添加调整大小的逻辑
            // 例如：根据内容调整模态窗口大小
        }
    }
}

// 全局模态窗口管理器实例
let modalManager;

// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    modalManager = new ModalManager();
    window.modalManager = modalManager; // 添加到全局作用域
});

// 导出模态窗口管理器
window.ModalManager = ModalManager;