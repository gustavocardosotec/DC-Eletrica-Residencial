(function () {
  "use strict";

  var menuButton = document.querySelector(".menu-toggle");
  var navigation = document.querySelector("#primary-nav");
  var mobileQuery = window.matchMedia("(max-width: 760px)");

  function syncMenuForViewport() {
    if (mobileQuery.matches) {
      navigation.hidden = true;
      menuButton.setAttribute("aria-expanded", "false");
    } else {
      navigation.hidden = false;
      menuButton.setAttribute("aria-expanded", "false");
    }
  }

  menuButton.addEventListener("click", function () {
    var willOpen = navigation.hidden;
    navigation.hidden = !willOpen;
    menuButton.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) {
      var firstLink = navigation.querySelector("a");
      if (firstLink) firstLink.focus();
    }
  });

  navigation.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (mobileQuery.matches) {
        navigation.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
      }
    });
  });

  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", syncMenuForViewport);
  } else {
    mobileQuery.addListener(syncMenuForViewport);
  }
  syncMenuForViewport();

  var header = document.querySelector(".site-header");
  var lastScrollY = window.scrollY;
  window.addEventListener("scroll", function () {
    var currentScrollY = window.scrollY;
    var menuIsOpen = menuButton.getAttribute("aria-expanded") === "true";
    if (currentScrollY < 24 || menuIsOpen || currentScrollY < lastScrollY - 3) {
      header.classList.remove("is-hidden");
    } else if (currentScrollY > lastScrollY + 4) {
      header.classList.add("is-hidden");
    }
    lastScrollY = Math.max(0, currentScrollY);
  }, { passive: true });

  var privacyBanner = document.querySelector("#privacy-banner");
  var privacyDialog = document.querySelector("#privacy-dialog");
  var privacyStorageKey = "dc-privacy-choice-v1";
  var storedPrivacyChoice = null;
  var analyticsStarted = false;

  try {
    storedPrivacyChoice = window.localStorage.getItem(privacyStorageKey);
  } catch (error) {
    storedPrivacyChoice = null;
  }

  function loadAnalytics() {
    if (analyticsStarted) return;
    analyticsStarted = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied"
    });
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted"
    });
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    var gtmScript = document.createElement("script");
    gtmScript.async = true;
    gtmScript.src = "https://www.googletagmanager.com/gtm.js?id=GTM-KLD56PM5";
    document.head.appendChild(gtmScript);

    if (typeof window.clarity !== "function") {
      var clarityStub = function () { (clarityStub.q = clarityStub.q || []).push(arguments); };
      window.clarity = clarityStub;
    }
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    var clarityScript = document.createElement("script");
    clarityScript.async = true;
    clarityScript.src = "https://www.clarity.ms/tag/zja5kk5q2o";
    document.head.appendChild(clarityScript);
  }

  function openPrivacyDialog() {
    if (typeof privacyDialog.showModal === "function") {
      privacyDialog.showModal();
    } else {
      privacyDialog.setAttribute("open", "");
    }
  }

  document.querySelectorAll("[data-open-privacy]").forEach(function (button) {
    button.addEventListener("click", openPrivacyDialog);
  });

  document.querySelectorAll("[data-close-privacy]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (typeof privacyDialog.close === "function") privacyDialog.close();
      else privacyDialog.removeAttribute("open");
    });
  });

  privacyDialog.addEventListener("click", function (event) {
    if (event.target === privacyDialog && typeof privacyDialog.close === "function") privacyDialog.close();
  });

  document.querySelectorAll("[data-privacy-choice]").forEach(function (button) {
    button.addEventListener("click", function () {
      var choice = button.getAttribute("data-privacy-choice");
      try {
        window.localStorage.setItem(privacyStorageKey, choice);
      } catch (error) {
        // A escolha ainda vale para esta visita mesmo se o navegador bloquear armazenamento local.
      }

      privacyBanner.hidden = true;
      if (typeof privacyDialog.close === "function" && privacyDialog.open) privacyDialog.close();
      else privacyDialog.removeAttribute("open");

      if (choice === "analytics") {
        loadAnalytics();
      } else if (analyticsStarted) {
        if (typeof window.gtag === "function") {
          window.gtag("consent", "update", {
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied",
            analytics_storage: "denied"
          });
        }
        if (typeof window.clarity === "function") {
          window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
        }
        window.setTimeout(function () { window.location.reload(); }, 120);
      }
    });
  });

  if (storedPrivacyChoice === "analytics") {
    loadAnalytics();
  } else if (storedPrivacyChoice !== "essential") {
    privacyBanner.hidden = false;
  }

  var serviceImageViewer = document.querySelector("#service-image-viewer");
  var serviceViewerImage = document.querySelector("#service-viewer-image");
  var serviceViewerTitle = document.querySelector("#service-image-title");
  var serviceViewerDescription = document.querySelector("#service-image-description");

  document.querySelectorAll(".service-image-button").forEach(function (button) {
    button.addEventListener("click", function () {
      var card = button.closest(".service-card");
      var image = button.querySelector("img");
      var imageSet = image.getAttribute("srcset");
      var largestImage = imageSet ? imageSet.split(",").pop().trim().split(/\s+/)[0] : (image.currentSrc || image.src);
      serviceViewerImage.src = largestImage;
      serviceViewerImage.alt = image.alt;
      serviceViewerTitle.textContent = card.querySelector("h3").textContent;
      serviceViewerDescription.textContent = card.querySelector("p").textContent;
      serviceImageViewer.showModal();
    });
  });

  serviceImageViewer.addEventListener("click", function (event) {
    if (event.target === serviceImageViewer && serviceImageViewer.open) serviceImageViewer.close();
  });

  var form = document.querySelector("#contact-form");
  var status = document.querySelector("#form-status");
  var phoneNumber = "5514920095531";
  var web3FormsAccessKey = "fc58130a-9109-4bb0-a3cd-aebda41385dc";

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var submitter = event.submitter || document.activeElement;
    var data = Object.fromEntries(new FormData(form).entries());

    if (data.botcheck) return;

    var note = String(data.mensagem || "").trim();
    var message = [
      "Olá! Vim pelo site e gostaria de um orçamento.",
      "Nome: " + String(data.nome || "").trim(),
      "Telefone: " + String(data.telefone || "").trim(),
      "Assunto: " + String(data.assunto || "").trim(),
      note ? "Mensagem: " + note : ""
    ].filter(Boolean).join("\n");

    status.classList.remove("error");

    if (submitter && submitter.value === "email") {
      status.textContent = "Enviando sua mensagem...";
      var emailPayload = Object.assign({}, data, {
        access_key: web3FormsAccessKey,
        subject: "Novo pedido pelo site",
        from_name: "DC Elétrica Residencial"
      });
      delete emailPayload.botcheck;

      try {
        var response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(emailPayload)
        });
        var result = await response.json();
        if (!response.ok || !result.success) throw new Error("Falha ao enviar.");
        form.reset();
        status.textContent = "Mensagem enviada. A DC Elétrica vai retornar em breve.";
      } catch (error) {
        status.textContent = "Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.";
        status.classList.add("error");
      }
      return;
    }

    var whatsappUrl = "https://wa.me/" + phoneNumber + "?text=" + encodeURIComponent(message);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    status.textContent = "O WhatsApp foi aberto com os dados do seu pedido.";
  });
}());
