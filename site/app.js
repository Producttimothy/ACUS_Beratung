const $ = s=>document.querySelector(s), de=document.documentElement.lang==='de';
$('#menu').onclick=e=>e.currentTarget.setAttribute('aria-expanded',$('nav').classList.toggle('open'));
const notice=$('#notice');
try {notice.hidden=sessionStorage.getItem('acus-notice')==='1'} catch {notice.hidden=false}
$('#dismiss').onclick=()=>{notice.hidden=true;try{sessionStorage.setItem('acus-notice','1')}catch{}};
if($('form')){
 $('#availability').textContent=de?acus.availabilityDE:acus.availabilityEN;
 if(acus.booking.startsWith('https://'))$('#book').href=acus.booking;
 else $('#book').onclick=()=>{$('#message').value ||= de?'Ich möchte ein kostenloses Erstgespräch vereinbaren. Mein Wunschtermin ist ':'I would like a free introductory call. My preferred date is ';$('#message').focus()};
 const form=$('form');
 if(!acus.email)$('form button').textContent=de?'Anfrage als Text speichern':'Save inquiry as text';
 form.onsubmit=e=>{
  e.preventDefault();
  const body=['#name','#email','#message'].map(s=>$(s).value).join('\n');
  if(acus.email){location.href='mailto:'+acus.email+'?subject=ACUS%20Project&body='+encodeURIComponent(body);return}
  const link=document.createElement('a');link.download='ACUS.txt';link.href=URL.createObjectURL(new Blob([body],{type:'text/plain'}));link.click();
  $('output').textContent=de?'Entwurf gespeichert. Kein Versand – die Kontaktadresse fehlt noch.':'Draft saved. Nothing sent – contact address not configured.'
 }
}

const recipient = acus.email.trim();
if (recipient) {
  for (const link of document.querySelectorAll('a.service-mail')) {
    link.href = 'mailto:' + encodeURIComponent(recipient).replace('%40', '@') + link.getAttribute('href').slice(7);
  }
}
