/* ===== Manage subscription (on the profile page) =====
   Shows the plan, when access ends or renews, the payment history, and lets the user:
   cancel at the end of the paid month, change their mind, ask for a refund in the first REFUND_DAYS days,
   and print a receipt. With a backend (API.base) it calls:
     POST /v1/billing/cancel       { reason, refund }  ->  { status, accessUntil }
     POST /v1/billing/cancel/undo                      ->  { status }
   Without a backend it works on the local demo account so the whole flow can be tried. */
const dayMs = 864e5;
const daysSince = iso => (Date.now() - Date.parse(iso)) / dayMs;
const refundOpen = () => !!(S.sub && S.plan && S.plan.status === 'paid' && !S.plan.refund && S.plan.paidAt && daysSince(S.plan.paidAt) <= REFUND_DAYS);
const refundDaysLeft = () => Math.max(1, Math.ceil(REFUND_DAYS - daysSince(S.plan.paidAt)));
const REASONS = [['', 'Choose a reason (optional)'], ['too_expensive', 'It costs too much'], ['not_using', 'I\u2019m not using it enough'], ['finished_school', 'I\u2019ve finished my course or school year'], ['found_alternative', 'I found something else'], ['technical_problem', 'Something didn\u2019t work for me'], ['privacy', 'A privacy concern'], ['other', 'Something else']];
$('#cmReason').innerHTML = REASONS.map(r => '<option value="' + r[0] + '">' + r[1] + '</option>').join('');

function refreshPlanText() { $('#plan').textContent = planTitle(); $('#planNote').textContent = planNote(); }

function renderManage() {
  const el = $('#manage'); if (!el || !S.user) return;
  const p = S.plan, role = roleOf(S.user), teacher = role === 'teacher';
  let h = '';
  if (S.sub && p) {
    const ends = !!p.cancelAtEnd;
    h += '<div class="mgrid"><div><small>Plan</small><b>' + (teacher ? 'Lecturer or teacher' : 'Student') + '</b></div><div><small>Price</small><b>' + esc(p.display) + ' per month</b></div>' +
      '<div><small>Paid with</small><b>' + esc(methodName(p.method)) + '</b></div><div><small>' + (ends ? 'Access ends on' : (p.auto ? 'Next payment' : 'Paid until')) + '</small><b>' + esc(longDate(p.renewsAt)) + '</b></div></div>';
    if (p.refund === 'requested') h += '<p class="note"><b>Refund requested</b> on ' + esc(longDate(p.refundAt)) + '. We will email you when it is done. Your access ends then.</p>';
    else if (ends) h += '<p class="note">You cancelled. You keep full access until <b>' + esc(longDate(p.renewsAt)) + '</b>, and then your account goes back to the free plan.</p>';
    h += '<div class="row" style="margin:12px 0 0">';
    if (p.refund === 'requested') { /* nothing to press while a refund is being handled */ }
    else if (ends) h += '<button class="btn" data-mg="undo">Keep my subscription</button>';
    else h += (p.auto ? '<a class="btn ghost sm" href="https://www.paypal.com/myaccount/autopay/" target="_blank" rel="noopener">Change how I pay</a>' : '<button class="btn ghost sm" data-go="checkout">Pay for next month</button>') + '<button class="btn ghost sm" data-mg="cancel">Cancel subscription</button>';
    h += '</div>';
    if (refundOpen() && !ends) h += '<p class="note" style="margin-top:8px">Changed your mind already? You can ask for a refund for the next <b>' + refundDaysLeft() + ' day' + (refundDaysLeft() > 1 ? 's' : '') + '</b> (a ' + REFUND_DAYS + '-day refund period). Press Cancel subscription to ask.</p>';
  } else if (p && p.status === 'pending') {
    h += '<p class="note">Your PayPal payment is waiting to be confirmed. Once it is, your account unlocks.</p>';
  } else {
    h += '<p class="note">' + (p && p.status === 'expired' ? 'Your subscription has ended.' : 'You are on the free plan.') + '</p><p><button class="btn sm" data-go="checkout">' + (p && p.status === 'expired' ? 'Subscribe again' : 'Choose a plan and pay') + '</button></p>';
  }
  const pays = S.payments || [];
  if (pays.length) h += '<h4 style="margin:18px 0 6px">Payment history</h4><div class="phist">' + pays.map((x, i) => '<div class="prow"><span>' + esc(longDate(x.at)) + '</span><span>' + esc(x.charged || x.display) + '</span><span class="note">' + esc(methodName(x.method)) + (x.status === 'refund requested' ? ' &middot; refund requested' : '') + '</span><button class="lnk2" data-mg="receipt" data-i="' + i + '">Receipt</button></div>').join('') + '</div>';
  el.innerHTML = h;
}

/* ---------- cancel ---------- */
function openCancel() {
  const p = S.plan, teacher = roleOf(S.user) === 'teacher', ok = refundOpen();
  $('#cmInfo').innerHTML = 'You will keep full access until <b>' + esc(longDate(p.renewsAt)) + '</b>. After that your account goes back to the free plan.';
  $('#cmKeep').innerHTML = ['Your notes, references and Learn progress are kept'].concat(teacher ? ['Your marking modules are kept. Beyond the first 3 they become read-only'] : [], ['You can subscribe again at any time']).map(x => '<li>' + esc(x) + '</li>').join('');
  $('#cmReason').value = ''; $('#cmRefund').checked = false;
  $('#cmRefundBox').style.display = ok ? 'flex' : 'none';
  $('#cmRefundTxt').textContent = ok ? 'I also want a refund. I am within the ' + REFUND_DAYS + '-day refund period (' + refundDaysLeft() + ' day' + (refundDaysLeft() > 1 ? 's' : '') + ' left). My access ends when the refund is done.' : '';
  $('#cmGo').textContent = 'Cancel at the end of my month'; $('#cancelModal').classList.add('on'); $('#cmKeepBtn').focus();
}
$('#cmRefund').addEventListener('change', e => { $('#cmGo').textContent = e.target.checked ? 'Cancel and ask for a refund' : 'Cancel at the end of my month'; });
const closeCancel = () => $('#cancelModal').classList.remove('on');
$('#cmKeepBtn').onclick = closeCancel;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCancel(); });

$('#cmGo').onclick = async () => {
  const reason = $('#cmReason').value, refund = $('#cmRefund').checked && refundOpen(), b = $('#cmGo'); b.disabled = true;
  try {
    if (API.base) { const r = await API.call('/v1/billing/cancel', { reason, refund }); if (r && r.accessUntil) S.plan.renewsAt = r.accessUntil; }
    const now = new Date().toISOString();
    S.plan.cancelAtEnd = true; S.plan.cancelledAt = now; S.plan.cancelReason = reason;
    if (refund) { S.plan.refund = 'requested'; S.plan.refundAt = now; if (S.payments && S.payments[0]) S.payments[0].status = 'refund requested'; }
    savePlan(); closeCancel(); renderManage(); refreshPlanText();
    toast(refund ? 'Cancelled. We have your refund request and will email you.' : 'Done. You keep full access until ' + longDate(S.plan.renewsAt) + '.');
  } catch (e) { toast('We couldn\u2019t cancel just now. Please try again.'); }
  finally { b.disabled = false; }
};

/* ---------- change your mind ---------- */
async function undoCancel() {
  const p = S.plan;
  if (p.auto) { toast('PayPal can\u2019t bring back a cancelled automatic subscription. You can subscribe again on ' + longDate(p.renewsAt) + '.'); return; }
  try {
    if (API.base) await API.call('/v1/billing/cancel/undo', {});
    p.cancelAtEnd = false; delete p.cancelledAt; delete p.cancelReason; savePlan(); renderManage(); refreshPlanText();
    toast('Welcome back! Your subscription carries on.');
  } catch (e) { toast('We couldn\u2019t do that just now. Please try again.'); }
}

/* ---------- receipt ---------- */
function printReceipt(i) {
  const x = (S.payments || [])[i]; if (!x) return;
  const no = 'SS-' + String(x.at).slice(0, 10).replace(/-/g, '') + '-' + String(x.id || i).slice(-6).toUpperCase();
  const r = $('#receiptArea');
  r.innerHTML = '<h2>Payment receipt</h2><p><b>' + esc(COMPANY.name) + '</b><br>' + esc(COMPANY.address) + '<br>Registration number: ' + esc(COMPANY.regNo) + '</p>' +
    '<table><tr><td>Receipt number</td><td>' + esc(no) + '</td></tr><tr><td>Date</td><td>' + esc(longDate(x.at)) + '</td></tr><tr><td>Customer</td><td>' + esc(S.user.name) + ' (' + esc(S.user.email) + ')</td></tr>' +
    '<tr><td>Item</td><td>StudySense ' + (roleOf(S.user) === 'teacher' ? 'lecturer' : 'student') + ' plan, 1 month</td></tr><tr><td>Amount paid</td><td><b>' + esc(x.charged || x.display) + '</b></td></tr><tr><td>Paid with</td><td>' + esc(methodName(x.method)) + '</td></tr>' +
    (x.id ? '<tr><td>PayPal reference</td><td>' + esc(x.id) + '</td></tr>' : '') + '</table><p class="note">Thank you for studying with StudySense.</p>';
  r.style.display = 'block'; r.classList.add('print-area'); document.body.classList.add('printing'); setTimeout(() => window.print(), 150);
}
window.addEventListener('afterprint', () => { const r = $('#receiptArea'); if (r) { r.style.display = 'none'; r.classList.remove('print-area'); } });

$('#manage').addEventListener('click', e => {
  const b = e.target.closest('[data-mg]'); if (!b) return;
  if (b.dataset.mg === 'cancel') openCancel();
  else if (b.dataset.mg === 'undo') undoCancel();
  else if (b.dataset.mg === 'receipt') printReceipt(+b.dataset.i);
});
