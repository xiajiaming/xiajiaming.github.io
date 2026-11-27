// 《百草仙谷：神农采药王》Web / 微信小游戏 IAA 激励视频与仙鹤助战口令分享桥接脚本
// 1.0.0 初审期间保持 adUnitId 为空字符串，流量主开通后在 AdBridge.gd 填入真实 adUnitId 即可无缝切换
window.__ccvShowRewardedAd = function (adUnitId) {
  if (!adUnitId || typeof wx === "undefined" || !wx.createRewardedVideoAd) {
    console.log("[ShennongHerb] Safe local/review reward mode");
    return true;
  }
  try {
    if (!window.__ccvRewardedAdInstance) {
      window.__ccvRewardedAdInstance = wx.createRewardedVideoAd({ adUnitId: adUnitId });
    }
    window.__ccvRewardedAdInstance.show().catch(function () {
      window.__ccvRewardedAdInstance.load().then(function () {
        window.__ccvRewardedAdInstance.show();
      });
    });
    return true;
  } catch (e) {
    console.warn("[ShennongHerb] Ad fallback:", e);
    return true;
  }
};

if (typeof wx !== "undefined" && wx.showShareMenu) {
  wx.showShareMenu({ withShareTicket: true, menus: ["shareAppMessage", "shareTimeline"] });
  wx.onShareAppMessage(function () {
    return {
      title: "来《百草仙谷》领我的金羽仙鹤口令，挥灵镰割满屏灵芝捉胖参娃！",
      query: "invite=SNV1"
    };
  });
}
