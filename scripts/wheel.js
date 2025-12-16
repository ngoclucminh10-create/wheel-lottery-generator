// 转盘渲染引擎
class WheelRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.config = null;
        this.theme = null;
        this.rotation = 0;
        this.isSpinning = false;

        // 设置高DPI支持
        this.setupHighDPI();
    }

    // 设置高DPI支持
    setupHighDPI() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();

        // 设置实际尺寸
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        // 缩放上下文以适应设备像素比
        this.ctx.scale(dpr, dpr);

        // 设置CSS尺寸
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    }

    // 设置配置和主题
    setConfig(config, theme) {
        this.config = config;
        this.theme = theme;
    }

    // 计算扇区
    calculateSectors() {
        const sectors = [];
        let currentAngle = -Math.PI / 2; // 从顶部开始

        this.config.options.forEach((option, index) => {
            const angleSize = (option.weight / this.config.totalWeight) * 2 * Math.PI;
            const color = this.theme.colors[index % this.theme.colors.length];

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

    // 绘制转盘
    draw() {
        if (!this.config || !this.theme) return;

        const rect = this.canvas.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // 确保半径不会为负数，设置最小半径
        const maxRadius = Math.min(centerX, centerY);
        const radius = Math.max(maxRadius > 10 ? maxRadius - 10 : maxRadius, 20);

        // 清空画布
        this.ctx.clearRect(0, 0, rect.width, rect.height);

        // 绘制背景
        this.ctx.fillStyle = this.theme.backgroundColor || '#2c3e50';
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius + 10, 0, 2 * Math.PI);
        this.ctx.fill();

        // 保存当前状态
        this.ctx.save();

        // 应用旋转
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(this.rotation);
        this.ctx.translate(-centerX, -centerY);

        // 计算并绘制扇区
        const sectors = this.calculateSectors();

        sectors.forEach((sector, index) => {
            // 绘制扇区
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, sector.startAngle, sector.endAngle);
            this.ctx.closePath();

            // 填充颜色
            this.ctx.fillStyle = sector.color;
            this.ctx.fill();

            // 绘制边框
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // 绘制文字
            this.drawText(sector, centerX, centerY, radius);
        });

        // 绘制中心圆
        this.ctx.restore();
        this.drawCenterCircle(centerX, centerY);

        return sectors;
    }

    // 绘制文字
    drawText(sector, centerX, centerY, radius) {
        const textRadius = radius * 0.7;
        const textX = centerX + Math.cos(sector.midAngle) * textRadius;
        const textY = centerY + Math.sin(sector.midAngle) * textRadius;

        // 设置文字样式
        this.ctx.fillStyle = this.theme.textColor || '#ffffff';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // 绘制文字阴影
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        this.ctx.shadowBlur = 3;
        this.ctx.shadowOffsetX = 1;
        this.ctx.shadowOffsetY = 1;

        // 旋转文字以适应扇区
        this.ctx.save();
        this.ctx.translate(textX, textY);

        // 计算文字旋转角度
        let rotation = sector.midAngle;
        // 确保文字始终朝外
        if (rotation > Math.PI / 2 && rotation < 3 * Math.PI / 2) {
            rotation += Math.PI;
        }

        this.ctx.rotate(rotation);
        this.ctx.fillText(sector.name, 0, 0);
        this.ctx.restore();

        // 重置阴影
        this.ctx.shadowColor = 'transparent';
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
    }

    // 绘制中心圆
    drawCenterCircle(centerX, centerY) {
        // 外圈
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 25, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fill();
        this.ctx.strokeStyle = '#333333';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        // 内圈
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 15, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#333333';
        this.ctx.fill();
    }

    // 旋转转盘
    rotate(angle) {
        this.rotation = angle;
        this.draw();
    }

    // 检查结果
    checkResult(rotation) {
        const sectors = this.calculateSectors();

        // 计算指针位置（顶部）
        const pointerAngle = (-Math.PI / 2 - rotation) % (2 * Math.PI);
        if (pointerAngle < 0) {
            return this.checkResult(rotation - 2 * Math.PI);
        }

        // 找出指针指向的扇区
        for (const sector of sectors) {
            let startAngle = sector.startAngle % (2 * Math.PI);
            let endAngle = sector.endAngle % (2 * Math.PI);

            if (startAngle < 0) startAngle += 2 * Math.PI;
            if (endAngle < 0) endAngle += 2 * Math.PI;

            if (pointerAngle >= startAngle && pointerAngle < endAngle) {
                return sector.name;
            }

            // 处理跨越0度的情况
            if (startAngle > endAngle) {
                if (pointerAngle >= startAngle || pointerAngle < endAngle) {
                    return sector.name;
                }
            }
        }

        // 默认返回第一个扇区
        return sectors[0].name;
    }

    // 动画旋转到指定角度
    animateTo(targetRotation, duration = 3000) {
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
            const easeProgress = this.easeOutCubic(progress);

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

                // 触发完成事件
                const event = new CustomEvent('spinComplete', {
                    detail: {
                        finalRotation: this.rotation,
                        result: this.checkResult(this.rotation)
                    }
                });
                // 同时在canvas和document层级触发事件
                this.canvas.dispatchEvent(event);
                document.dispatchEvent(event);
            }
        };

        requestAnimationFrame(animate);
    }

    // 缓动函数
    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    // 调整大小
    resize() {
        this.setupHighDPI();
        this.draw();
    }
}

// 导出转盘渲染器
window.WheelRenderer = WheelRenderer;