/* 관리자 로컬 데모와 Supabase 인증을 분리합니다. 실제 접근 제어는 SQL RLS에서 처리합니다. */
window.initAdmin=async function(onReady){
 const gate=$('#admin-gate'),body=$('#admin-content'),login=$('#admin-login'),logout=$('#admin-logout');
 if(AesopStore.isCloud()){$('#cloud-login-fields').hidden=false;$('#local-admin-note').hidden=true;$('#admin-email').required=true;$('#admin-password').required=true;}
 async function refresh(){const ok=await AesopStore.isAdmin();gate.hidden=ok;body.hidden=!ok;logout.hidden=!ok;if(ok)await onReady()}
 login.onsubmit=async e=>{e.preventDefault();try{await AesopStore.login($('#admin-email').value,$('#admin-password').value);$('#admin-password').value='';await refresh()}catch(e){reportError(e,'#login-status')}};
 logout.onclick=async()=>{try{await AesopStore.logout();location.reload()}catch(e){reportError(e)}};
 try{await refresh()}catch(e){reportError(e,'#login-status')}
};
