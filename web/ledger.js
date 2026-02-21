const groupForm = document.getElementById('group-form');
const nameInput = document.getElementById('group-name');
const nameError = document.getElementById('group-name-error');
const membersInput = document.getElementById('group-members');
const membersError = document.getElementById('group-members-error');
const container = document.getElementById('groups-container');
const statusEl = document.getElementById('ledger-status');

function parseMembers(raw) {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function setFieldValidity(input, errorEl, hintId, isValid, showError) {
  const flagged = !isValid && showError;
  input.setAttribute('aria-invalid', String(flagged));
  errorEl.hidden = !flagged;
  input.setAttribute('aria-describedby', flagged ? `${hintId} ${errorEl.id}` : hintId);
  return isValid;
}

nameInput.setAttribute('aria-invalid', 'false');
membersInput.setAttribute('aria-invalid', 'false');

nameInput.addEventListener('blur', () => {
  setFieldValidity(nameInput, nameError, 'group-name-hint', nameInput.value.trim().length >= 2, true);
});
membersInput.addEventListener('blur', () => {
  const unique = new Set(parseMembers(membersInput.value).map((m) => m.toLowerCase()));
  setFieldValidity(membersInput, membersError, 'group-members-hint', unique.size >= 2, true);
});

function renderGroups(groups) {
  container.replaceChildren();
  if (groups.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'No groups yet. Create a shared group above.';
    container.appendChild(empty);
    return;
  }

  for (const group of groups) {
    const article = document.createElement('article');
    article.className = 'group-card';

    const title = document.createElement('h3');
    title.textContent = `${group.name} (${group.currency})`;

    const members = document.createElement('p');
    members.className = 'muted';
    members.textContent = `Members: ${group.members.join(', ')}`;

    const settlements = document.createElement('ul');
    if (!group.settlements || group.settlements.length === 0) {
      const settledItem = document.createElement('li');
      settledItem.textContent = 'All balances settled.';
      settlements.appendChild(settledItem);
    } else {
      for (const tr of group.settlements) {
        const li = document.createElement('li');
        li.textContent = `${tr.from} pays ${tr.to}: ${(tr.cents / 100).toFixed(2)} ${group.currency}`;
        settlements.appendChild(li);
      }
    }

    article.append(title, members, settlements);
    container.appendChild(article);
  }
}

async function fetchGroups() {
  const res = await fetch('/api/groups');
  const payload = await res.json();
  renderGroups(payload.groups || []);
}

groupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const validName = setFieldValidity(
    nameInput,
    nameError,
    'group-name-hint',
    nameInput.value.trim().length >= 2,
    true,
  );
  const memberList = parseMembers(membersInput.value);
  const unique = new Set(memberList.map((m) => m.toLowerCase()));
  const validMembers = setFieldValidity(
    membersInput,
    membersError,
    'group-members-hint',
    unique.size >= 2,
    true,
  );

  if (!validName) {
    nameInput.focus();
    return;
  }
  if (!validMembers) {
    membersInput.focus();
    return;
  }

  const currency = document.getElementById('group-currency').value;
  const res = await fetch('/api/groups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: nameInput.value.trim(),
      members: memberList,
      currency,
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    statusEl.textContent = err.error || 'Failed to create group.';
    return;
  }

  groupForm.reset();
  setFieldValidity(nameInput, nameError, 'group-name-hint', true, false);
  setFieldValidity(membersInput, membersError, 'group-members-hint', true, false);
  statusEl.textContent = 'Group created.';
  await fetchGroups();
});

fetchGroups();
