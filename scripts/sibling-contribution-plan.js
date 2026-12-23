(function () {
  "use strict";

  function ready(callback) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", callback, { once: true }); else callback(); }
  function value(id, fallback) { var node = document.getElementById(id); var text = node ? node.value.trim() : ""; return text || fallback; }
  function copyText(text, isCurrent) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(fallbackCopy);
    }
    return fallbackCopy();

    function fallbackCopy() {
      return new Promise(function (resolve, reject) {
        if (isCurrent && !isCurrent()) {
          reject(new Error("Plan changed"));
          return;
        }
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy") ? resolve() : reject(new Error("Copy failed"));
        } catch (error) {
          reject(error);
        } finally {
          document.body.removeChild(area);
        }
      });
    }
  }
  ready(function () {
    var form = document.getElementById("sibling-plan-form");
    if (!form) return;
    var participants = document.getElementById("participants-list");
    var summary = document.getElementById("planner-error-summary");
    var status = document.querySelector("[data-copy-status]");
    var result = document.getElementById("result-generated");
    var emptyResult = document.getElementById("result-empty");
    var output = document.getElementById("plan-summary-text");
    var buildButton = document.getElementById("build-plan");
    var copyButton = document.getElementById("copy-plan");
    var printButton = document.getElementById("print-plan");
    var initialResultMessage = emptyResult.textContent;
    var participantNumber = 3;
    var planRevision = 0;

    var copyOperation = 0;
    var activeCopyRequest = null;
    function cancelFeedbackScroll() {
      if (activeCopyRequest) activeCopyRequest.reveal = false;
    }
    ["wheel", "touchmove", "pointerdown", "keydown"].forEach(function (type) {
      window.addEventListener(type, cancelFeedbackScroll, { passive: true });
    });

    function beginCopy(button, isPlanCopy) {
      var request = { number: ++copyOperation, button: button, reveal: true, started: Date.now() };
      activeCopyRequest = request;
      window.clearTimeout(announce.timer);
      status.textContent = "";
      announce.isPlanCopy = isPlanCopy;
      var owner = button === copyButton ? "copy-plan" : button.getAttribute("data-copy-script");
      var slot = document.querySelector('[data-sibling-feedback-for="' + owner + '"]');
      if (slot && status.parentNode !== slot) slot.appendChild(status);
      return request;
    }

    function revealFeedback(request) {
      if (typeof window.requestAnimationFrame !== "function") return;
      window.requestAnimationFrame(function () {
        if (request.number !== copyOperation || !request.reveal || Date.now() - request.started > 600 || !status.textContent.trim()) return;
        var buttonBox = request.button.getBoundingClientRect();
        if (buttonBox.bottom < 0 || buttonBox.top > window.innerHeight) return;
        var box = status.getBoundingClientRect();
        if (box.top < 16 || box.bottom > window.innerHeight - 16) {
          status.scrollIntoView({ behavior: "instant", block: "nearest" });
        }
      });
    }

    function announce(message, isPlanCopy, request) {
      if (request.number !== copyOperation) return;
      status.textContent = message;
      announce.isPlanCopy = isPlanCopy;
      window.clearTimeout(announce.timer);
      announce.timer = window.setTimeout(function () {
        if (request.number === copyOperation) status.textContent = "";
      }, 3000);
      revealFeedback(request);
    }

    function hideResult(needsUpdate) {
      planRevision += 1;
      result.hidden = true;
      output.textContent = "";
      copyButton.disabled = true;
      printButton.disabled = true;
      emptyResult.textContent = needsUpdate
        ? "Update the plan summary to copy or print your changes."
        : initialResultMessage;
      emptyResult.hidden = false;
      buildButton.textContent = needsUpdate ? "Update plan summary" : "Create plan summary";
      if (announce.isPlanCopy) {
        window.clearTimeout(announce.timer);
        status.textContent = "";
        announce.isPlanCopy = false;
      }
    }

    function invalidateResult() {
      if (!result.hidden) hideResult(true);
    }
    function clearErrors() { summary.hidden = true; summary.replaceChildren(); form.querySelectorAll("[aria-invalid='true']").forEach(function (field) { field.removeAttribute("aria-invalid"); }); form.querySelectorAll(".sibling-inline-error").forEach(function (slot) { slot.textContent = ""; }); }
    function error(errors, field, slot, message, invalidTarget) { var target = invalidTarget || field; if (target) target.setAttribute("aria-invalid", "true"); if (slot) slot.textContent = message; errors.push({ field: field, target: target, message: message }); }
    function showErrors(errors) { if (!errors.length) return; var heading = document.createElement("h3"); heading.textContent = "Check the highlighted fields"; var list = document.createElement("ul"); errors.forEach(function (item, index) { var li = document.createElement("li"); var link = document.createElement("a"); link.href = "#" + item.target.id; link.textContent = item.message; link.addEventListener("click", function () { item.field.focus(); }); li.appendChild(link); list.appendChild(li); }); summary.append(heading, list); summary.hidden = false; summary.focus(); errors[0].field.focus(); }
    function updateRemoveLabels() { participants.querySelectorAll("[data-participant-row]").forEach(function (row, index) { var name = row.querySelector("[data-person-name]").value.trim(); row.querySelector("[data-remove-participant]").setAttribute("aria-label", "Remove " + (name || "participant " + (index + 1))); }); }
    function createParticipant() { var n = participantNumber++; var row = document.createElement("div"); row.className = "sibling-participant-row"; row.setAttribute("data-participant-row", ""); row.innerHTML = '<div><label for="participant-' + n + '-name">Person</label><input id="participant-' + n + '-name" data-person-name type="text" placeholder="Name or role" /></div><div><label for="participant-' + n + '-financial">Financial contribution</label><input id="participant-' + n + '-financial" data-person-financial type="text" placeholder="For example, 30% or phone bill" /></div><div><label for="participant-' + n + '-practical">Practical or category responsibility</label><input id="participant-' + n + '-practical" data-person-practical type="text" placeholder="For example, weekly transport" /></div><button type="button" class="sibling-remove-button" data-remove-participant>Remove</button><p class="sibling-inline-error" data-person-error aria-live="polite"></p>'; return row; }
    function participantData() { return Array.prototype.map.call(participants.querySelectorAll("[data-participant-row]"), function (row) { return { row: row, name: row.querySelector("[data-person-name]").value.trim(), financial: row.querySelector("[data-person-financial]").value.trim(), practical: row.querySelector("[data-person-practical]").value.trim() }; }); }
    function summaryText(people, method) { var lines = ["Sibling contribution plan", "", "Plan: " + value("plan-name", "Not specified"), "Start date: " + value("start-date", "Not set"), "Included expenses: " + value("included-expenses", "Not specified"), "Excluded expenses: " + value("excluded-expenses", "Not specified"), "Parent’s direct contribution: " + value("parent-direct", "Not specified"), "Contribution method: " + method, "", "People and responsibilities"]; people.forEach(function (person) { lines.push("- " + person.name + ": Financial contribution — " + (person.financial || "Not specified") + ". Practical or category responsibility — " + (person.practical || "Not specified") + "."); }); lines.push("", "Process", "- Usual first payer: " + value("first-payer", "Not specified"), "- Approval rule: " + value("approval-rule", "Not specified"), "- Reimbursement rhythm: " + value("reimbursement-rhythm", "Not specified"), "- Record keeper: " + value("record-keeper", "Not specified"), "- Review date: " + value("review-date", "Not set"), "- Unresolved items kept outside the agreed balance: " + value("unresolved-items", "None listed"), "", "This summary records the family’s current understanding. It is not a legal agreement and does not create an obligation that was not agreed."); return lines.join("\n"); }
    var methodGroup = document.getElementById("contribution-method-group");
    var methodError = document.getElementById("method-error");
    function clearMethodError() { methodGroup.removeAttribute("aria-invalid"); methodError.textContent = ""; var link = summary.querySelector('a[href="#contribution-method-group"]'); if (link) { link.closest("li").remove(); if (!summary.querySelector("li")) { summary.hidden = true; summary.replaceChildren(); } } }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearErrors();
      var errors = [];
      var name = document.getElementById("plan-name");
      if (!name.value.trim()) error(errors, name, document.getElementById("plan-name-error"), "Add a short name for this contribution plan.");
      var selected = form.querySelector("input[name='contribution-method']:checked");
      if (!selected) error(errors, form.querySelector("input[name='contribution-method']"), methodError, "Choose the contribution method the family plans to use.", methodGroup);
      var people = participantData();
      if (people.length < 2) error(errors, document.getElementById("add-participant"), document.getElementById("participants-error"), "Add at least two people to the plan.");
      people.forEach(function (person) {
        if (!person.name) error(errors, person.row.querySelector("[data-person-name]"), person.row.querySelector("[data-person-error]"), "Add a name or role for each person.");
      });
      if (errors.length) {
        invalidateResult();
        showErrors(errors);
        return;
      }
      output.textContent = summaryText(people, selected.value);
      emptyResult.hidden = true;
      result.hidden = false;
      copyButton.disabled = false;
      printButton.disabled = false;
      var reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("plan-result").scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    });

    form.addEventListener("input", invalidateResult);
    form.addEventListener("change", invalidateResult);
    document.getElementById("add-participant").addEventListener("click", function () {
      var row = createParticipant();
      participants.appendChild(row);
      document.getElementById("participants-error").textContent = "";
      updateRemoveLabels();
      invalidateResult();
      row.querySelector("[data-person-name]").focus();
    });
    participants.addEventListener("click", function (event) {
      var button = event.target.closest("[data-remove-participant]");
      if (!button) return;
      var rows = participants.querySelectorAll("[data-participant-row]");
      if (rows.length <= 2) {
        document.getElementById("participants-error").textContent = "A contribution plan needs at least two people.";
        return;
      }
      participants.removeChild(button.closest("[data-participant-row]"));
      updateRemoveLabels();
      invalidateResult();
    });
    participants.addEventListener("input", updateRemoveLabels);
    document.getElementById("clear-planner").addEventListener("click", function () {
      if (window.confirm("Clear this planner? This will remove the information you entered.")) form.reset();
    });
    form.addEventListener("reset", function () {
      participants.replaceChildren();
      participantNumber = 1;
      participants.appendChild(createParticipant());
      participants.appendChild(createParticipant());
      hideResult(false);
      clearErrors();
      updateRemoveLabels();
    });
    document.querySelectorAll("input[name='contribution-method']").forEach(function (radio) {
      radio.addEventListener("change", clearMethodError);
    });
    copyButton.addEventListener("click", function () {
      if (result.hidden) return;
      var revision = planRevision;
      var request = beginCopy(copyButton, true);
      function isCurrent() { return request.number === copyOperation && revision === planRevision && !result.hidden; }
      copyText(output.textContent, isCurrent).then(function () {
        if (isCurrent()) announce("Plan summary copied.", true, request);
      }).catch(function () {
        if (!isCurrent()) return;
        var range = document.createRange();
        range.selectNodeContents(output);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        announce("We could not copy the summary. Select the text and copy it manually.", true, request);
      });
    });
    printButton.addEventListener("click", function () {
      if (!result.hidden) window.print();
    });
    document.querySelectorAll("[data-copy-script]").forEach(function (button) {
      var state = { label: button.textContent, request: 0, timer: null };
      button.addEventListener("click", function () {
        var source = document.getElementById(button.getAttribute("data-copy-script"));
        var request = beginCopy(button, false);
        state.request = request.number;
        window.clearTimeout(state.timer);
        if (button.textContent !== state.label) button.textContent = state.label;
        function isCurrent() { return request.number === copyOperation; }
        copyText(source.textContent.trim(), isCurrent).then(function () {
          if (!isCurrent()) return;
          button.textContent = "Copied";
          announce("Copied", false, request);
          state.timer = window.setTimeout(function () {
            if (state.request === request.number) button.textContent = state.label;
          }, 1800);
        }).catch(function () {
          if (!isCurrent()) return;
          var range = document.createRange();
          range.selectNodeContents(source);
          window.getSelection().removeAllRanges();
          window.getSelection().addRange(range);
          announce("We could not copy this message. Select the text and copy it manually.", false, request);
        });
      });
    });
    updateRemoveLabels();
  });
})();
