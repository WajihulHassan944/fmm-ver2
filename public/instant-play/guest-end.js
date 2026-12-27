/* PRIVATE PREVIEW ONLY: the Guest label and Start over, in place of the account buttons. */
{
  const top = route; route = () => { top(); $('#switch').innerHTML = '<span class="who">Guest</span><button type="button" class="out" data-do="gagain">Start over</button>'; };
  ACT.gagain = () => { dlg.innerHTML = '<div class="dl"><h2>Start over?</h2><p>This clears the guest scores and history on this device and returns to the homepage.</p><div class="row"><button class="btn" data-do="gagainyes">Yes, start over</button><button class="btn line" data-do="close">Keep playing</button></div></div>'; dlg.showModal(); };
  ACT.gagainyes = () => { GUEST.reset(); location.href = '/'; };
}
