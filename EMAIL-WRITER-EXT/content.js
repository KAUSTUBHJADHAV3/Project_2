console.log("Email Writer");

// ✅ Get email content from Gmail message area
function getEmailContent() {
  const selectors = [
    '.h7',
    '.a3s.aiL',
    '.gmail_quote',
    '[role="presentation"]'
  ];

  for (const selector of selectors) {
    const content = document.querySelector(selector);
    if (content) {
      return content.innerText.trim();
    }
  }
  return '';
}

// ✅ Find Gmail compose toolbar
function findComposeToolbar() {
  const selectors = ['.btC', '.aDh', '[role="toolbar"]', '.gU.Up'];
  for (const selector of selectors) {
    const toolbar = document.querySelector(selector);
    if (toolbar) {
      return toolbar;
    }
  }
  return null;
}

// ✅ Create the AI Reply button
function createAIButton() {
  const button = document.createElement('div');
  button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3 ai-reply-button';
  button.style.marginRight = '8px';
  button.setAttribute('role', 'button');
  button.setAttribute('data-tooltip', 'Generate AI Reply');
  button.textContent = '✨ AI Reply';
  return button;
}

// ✅ Inject the AI Reply button into Gmail compose window
function injectButton() {
  const existingButton = document.querySelector('.ai-reply-button');
  if (existingButton) {
    existingButton.remove();
  }

  const toolbar = findComposeToolbar();
  if (!toolbar) {
    console.log("Toolbar not found");
    return;
  }

  console.log("Toolbar found");
  const button = createAIButton();

  button.addEventListener('click', async () => {
    try {
      button.textContent = '⏳ Generating...';
      button.style.opacity = '0.6';

      const emailContent = getEmailContent();

      const response = await fetch("http://localhost:8080/api/email/generate", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          emailContent: emailContent,
          tone: "professional"
        })
      });

      if (!response.ok) {
        throw new Error("API Request Failed");
      }

      const generatedReply = await response.text();

      const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');
      if (composeBox) {
        composeBox.focus();
        document.execCommand('insertText', false, generatedReply);
      }

      button.textContent = '✨ AI Reply';
      button.style.opacity = '1';
    } catch (error) {
      console.error("Error generating AI reply:", error);
      button.textContent = '⚠️ Error';
      button.style.opacity = '1';
    }
  });

  toolbar.insertBefore(button, toolbar.firstChild);
}

// ✅ Observe Gmail DOM changes for compose window
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    const addedNodes = Array.from(mutation.addedNodes);
    const hasComposeElements = addedNodes.some(node =>
      node.nodeType === Node.ELEMENT_NODE &&
      (
        node.matches('.aDh, .btC[role="dialog"]') ||
        node.querySelector('.aDh, .btC[role="dialog"]')
      )
    );

    if (hasComposeElements) {
      console.log("Compose Window Detected.");
      setTimeout(injectButton, 500);
    }
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});
