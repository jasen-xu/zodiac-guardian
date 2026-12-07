// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const zodiacId = urlParams.get('id');

    if (zodiacId) {
        // 有 id 参数 → 显示详情页
        showDetailPage(zodiacId);
    } else {
        // 无 id 参数 → 显示列表页
        showListPage();
    }
});

// 显示生肖选择列表页
function showListPage() {
    const listPage = document.getElementById('guardianListPage');
    const detailPage = document.getElementById('guardianDetailPage');
    listPage.style.display = 'block';
    detailPage.style.display = 'none';
    document.title = '生肖守护神 - 易道';

    const grid = document.getElementById('guardianZodiacGrid');
    zodiacData.forEach((zodiac, index) => {
        const card = document.createElement('a');
        card.href = `guardian.html?id=${zodiac.id}`;
        card.className = 'guardian-zodiac-card';
        card.style.animationDelay = `${index * 0.06}s`;

        card.innerHTML = `
            <div class="guardian-zodiac-image">
                <img src="${zodiac.image}" alt="生肖${zodiac.name}" onerror="this.style.display='none';this.parentNode.querySelector('.zodiac-fallback').style.display='flex';">
                <div class="zodiac-fallback">${zodiac.name}</div>
            </div>
            <div class="guardian-zodiac-info">
                <div class="guardian-zodiac-name">生肖${zodiac.name}</div>
                <div class="guardian-zodiac-guardian">${zodiac.guardian}</div>
                <div class="guardian-zodiac-blessing">${zodiac.blessing}</div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 显示守护神详情页
function showDetailPage(zodiacId) {
    const listPage = document.getElementById('guardianListPage');
    const detailPage = document.getElementById('guardianDetailPage');
    listPage.style.display = 'none';
    detailPage.style.display = 'block';

    const zodiac = zodiacData.find(z => z.id === zodiacId);

    if (!zodiac) {
        if (typeof Toast !== 'undefined') Toast.warning('未找到该生肖守护神'); else alert('未找到该生肖守护神');
        window.location.href = 'guardian.html';
        return;
    }

    document.title = `${zodiac.name} - ${zodiac.guardian} | 生肖守护神`;

    // 更新祝福文字 - 分两列
    const blessingText = zodiac.blessing;
    const blessingHalf = Math.ceil(blessingText.length / 2);
    document.getElementById('blessingCol1').textContent = blessingText.substring(0, blessingHalf);
    document.getElementById('blessingCol2').textContent = blessingText.substring(blessingHalf);

    // 更新说明文字 - 分两列
    const descriptionText = zodiac.description;
    const descHalf = Math.ceil(descriptionText.length / 2);
    document.getElementById('descriptionCol1').textContent = descriptionText.substring(0, descHalf);
    document.getElementById('descriptionCol2').textContent = descriptionText.substring(descHalf);

    // 设置图片
    const imgElement = document.getElementById('guardianImage');
    imgElement.src = zodiac.image;
    imgElement.alt = `${zodiac.guardian} - ${zodiac.name}之守护神`;
    imgElement.onerror = function() {
        if (typeof Toast !== 'undefined') Toast.error('图片加载失败，请检查图片文件是否存在'); else alert('图片加载失败，请检查图片文件是否存在');
    };

    // 设置模糊背景图
    const bgElement = document.getElementById('guardianBg');
    if (bgElement) {
        bgElement.src = zodiac.image;
    }

    // 设置音频并自动播放
    const audioPlayer = document.getElementById('audioPlayer');
    const audioSource = document.getElementById('audioSource');
    audioSource.src = zodiac.audio;
    audioPlayer.load();

    // 印章视频按钮（所有生肖均显示）
    const sealBtn = document.getElementById('sealBtn');
    if (sealBtn) {
        if (zodiac.seal) {
            sealBtn.style.display = 'block';
            const sealImg = sealBtn.querySelector('.seal-icon');
            if (sealImg) sealImg.src = zodiac.seal;
        } else {
            sealBtn.style.display = 'none';
        }
    }

    // 视频播放（有 video 链接时启用印章点击播放，否则仅播放音频）
    if (zodiac.video) {
        sealBtn && sealBtn.addEventListener('click', function onSealClick() {
            playSealVideo(zodiac.video);
        }, { once: true });
        audioPlayer.play().catch(function(error) {
            console.log('自动播放被浏览器阻止，需要用户交互后才能播放:', error);
        });
    } else {
        audioPlayer.play().catch(function(error) {
            console.log('自动播放被浏览器阻止，需要用户交互后才能播放:', error);
        });
    }

    // 今日守护语（同一生肖 + 同一天固定同一句，次日零点自动切换）
    var q = null;
    if (typeof getGuardianQuoteFor === 'function') {
        q = getGuardianQuoteFor(zodiac.id);
        var quoteEl = document.getElementById('dailyQuoteText');
        if (quoteEl) {
            quoteEl.textContent = '「' + q.text + '」';
            quoteEl.setAttribute('data-date-key', q.dateKey);
            quoteEl.setAttribute('data-index', String(q.index));
            quoteEl.setAttribute('data-zodiac', q.zodiacId);
        }
    }

    // 分享守护：携带生肖与日期参数，保证分享页与当日同生肖完全一致
    var shareBtn = document.getElementById('shareGuardianBtn');
    if (shareBtn) {
        var dateKey = q ? q.dateKey : '';
        shareBtn.href = 'share-guardian.html?id=' + encodeURIComponent(zodiac.id) + '&d=' + encodeURIComponent(dateKey);
        shareBtn.addEventListener('click', function (e) {
            // 允许默认跳转打开分享页；同时尝试调用系统分享（可用时）
            if (navigator.share) {
                e.preventDefault();
                var shareUrl = location.origin + location.pathname.replace('guardian.html', 'share-guardian.html') + '?id=' + encodeURIComponent(zodiac.id) + '&d=' + encodeURIComponent(dateKey);
                navigator.share({
                    title: zodiac.name + ' · 今日守护语 | 易道生肖守护',
                    text: '「' + (q ? q.text : '') + '」',
                    url: shareUrl
                }).catch(function () { /* 用户取消，忽略 */ });
            }
        });
    }
}

// 点击印章按钮播放视频
function playSealVideo(videoSrc) {
    const overlay = document.getElementById('videoOverlay');
    const video = document.getElementById('guardianVideo');
    const source = video.querySelector('source');

    if (!videoSrc) return;

    overlay.style.height = window.innerHeight + 'px';
    overlay.style.display = 'flex';
    source.src = videoSrc;
    video.load();

    video.addEventListener('ended', function onEnded() {
        video.removeEventListener('ended', onEnded);
        hideVideoOverlay();
    });

    video.play().catch(function(error) {
        console.log('视频播放被阻止:', error);
        hideVideoOverlay();
    });
}

// 播放守护神视频
function playGuardianVideo(videoSrc, audioPlayer) {
    const overlay = document.getElementById('videoOverlay');
    const video = document.getElementById('guardianVideo');
    const source = video.querySelector('source');

    // 动态设置高度兑底
    overlay.style.height = window.innerHeight + 'px';
    window.addEventListener('resize', function() {
        overlay.style.height = window.innerHeight + 'px';
    });

    overlay.style.display = 'flex';
    source.src = videoSrc;
    video.load();

    video.addEventListener('ended', function onEnded() {
        video.removeEventListener('ended', onEnded);
        hideVideoOverlay();
        // 视频结束后延迟5秒播放音频
        setTimeout(function() {
            audioPlayer.play().catch(function(error) {
                console.log('音频自动播放被阻止:', error);
            });
        }, 5000);
    });

    video.play().catch(function(error) {
        console.log('视频自动播放被阻止:', error);
        hideVideoOverlay();
        audioPlayer.play().catch(function(e) {
            console.log('音频自动播放被阻止:', e);
        });
    });
}

// 隐藏视频层
function hideVideoOverlay() {
    const overlay = document.getElementById('videoOverlay');
    overlay.classList.add('video-fade-out');
    setTimeout(function() {
        overlay.style.display = 'none';
        overlay.classList.remove('video-fade-out');
    }, 500);
}

// 跳过视频
function skipVideo() {
    const video = document.getElementById('guardianVideo');
    video.pause();
    hideVideoOverlay();
    // 跳过后延迟5秒播放音频
    const audioPlayer = document.getElementById('audioPlayer');
    setTimeout(function() {
        audioPlayer.play().catch(function(error) {
            console.log('音频自动播放被阻止:', error);
        });
    }, 5000);
}
