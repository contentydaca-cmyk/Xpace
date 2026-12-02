// Cache the perspective views shared by the reward track. Equipment keeps its in-game emblem.
let accountRewardTextures;

function paintAccountSpark(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    const turn = .42, tilt = -.21;
    const project = ([x, y, z]) => {
        const depth = x * Math.sin(turn) + z * Math.cos(turn);
        const viewDepth = depth * Math.cos(tilt) - y * Math.sin(tilt);
        const scale = 200 / (200 - viewDepth);
        return {
            x: 80 + (x * Math.cos(turn) - z * Math.sin(turn)) * scale,
            y: 80 + (y * Math.cos(tilt) + depth * Math.sin(tilt)) * scale,
            depth: viewDepth
        };
    };
    const rim = Array.from({ length: 6 }, (_, index) => {
        const angle = index * Math.PI / 3;
        return project([33 * Math.cos(angle), -6, 33 * Math.sin(angle)]);
    });
    const tips = [project([0, -57, 0]), project([0, 49, 0])];
    const colors = [
        ['#fff8c4', '#e78624', '#ffe679', '#fffceb', '#ffd649', '#b86a29'],
        ['#ffc960', '#a85520', '#da7f24', '#fff188', '#ef9d22', '#9c511b']
    ];
    const faces = tips.flatMap((tip, end) => rim.map((first, side) => {
        const second = rim[(side + 1) % rim.length];
        return { points: [tip, first, second], color: colors[end][side], depth: tip.depth + first.depth + second.depth };
    }));
    for (const { points, color } of faces.sort((a, b) => a.depth - b.depth)) {
        const [tip, first, second] = points;
        const material = ctx.createLinearGradient(tip.x, tip.y, (first.x + second.x) / 2, (first.y + second.y) / 2);
        material.addColorStop(0, color);
        material.addColorStop(1, '#d77b29');
        capsulePolygon(ctx, points);
        ctx.fillStyle = material;
        ctx.strokeStyle = '#fff0a46e';
        ctx.lineWidth = 1.15;
        ctx.fill();
        ctx.stroke();
    }
    return true;
}

function prepareAccountRewardTextures(dialog) {
    if (!accountRewardTextures) {
        accountRewardTextures = {};
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 160;
        if (paintAccountSpark(canvas)) accountRewardTextures.spark = canvas.toDataURL();
        for (const type of ['standard', 'deep']) {
            canvas.width = 160;
            const paint = createCapsulePainter(canvas, type === 'deep', true);
            if (!paint) break;
            paint();
            accountRewardTextures[type] = canvas.toDataURL();
        }
    }
    if (dialog.dataset.rewardTextures) return;
    for (const [type, url] of Object.entries(accountRewardTextures)) {
        dialog.style.setProperty(`--account-art-${type}`, `url("${url}")`);
    }
    dialog.dataset.rewardTextures = 'ready';
}

function accountRewardModels(reward, title) {
    const models = [];
    const media = (kind, content) => `<span class="account-reward-model" data-kind="${kind}">${content}</span>`;
    const hardware = (kind, face) => media(kind, `<span class="account-model-hardware"><span class="account-model-face">${face}</span></span>`);

    if (reward.capsule) models.push(media(reward.capsule, '<span class="account-model-sprite"></span>'));
    if (reward.moduleId || reward.superId) {
        models.push(hardware(reward.moduleId ? 'module' : 'super',
            garageEmblem(reward.moduleId || reward.superId, `account-${reward.level}`)));
    }
    if (reward.freeCraft) models.push(hardware('craft', '[[xp:craft-tools]]'));
    if (reward.frameId) models.push(hardware('frame', `<span class="account-model-frame" data-account-frame="${reward.frameId}">[[xp:user]]</span>`));
    if (title) models.push(hardware('title', title.icon || '[[xp:star]]'));
    if (!models.length) models.push(media('spark', '<span class="account-model-sprite"></span>'));
    return `<span class="account-reward-stage" aria-hidden="true">${models.join('')}</span>`;
}
