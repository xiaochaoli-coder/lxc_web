import { COMMUNITY_EVENT } from '../const/events'

const EMBEDDED_BACK_SCRIPT = `(function(){
  if(window.__valuluTryCommunityBack&&window.__valuluTryCommunityBack())return;
  if(typeof uni!=='undefined'&&uni.postMessage){
    uni.postMessage({data:{eventType:'${COMMUNITY_EVENT.NAVIGATE_BACK}'}});
  }
})();`

export function runEmbeddedCommunityBack(webViewRef: { evalJS?: (script: string) => boolean } | null) {
  webViewRef?.evalJS?.(EMBEDDED_BACK_SCRIPT)
}
