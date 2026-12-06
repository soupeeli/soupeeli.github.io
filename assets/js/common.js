$(document).ready(function () {
  function updateDisclosureButtons(publication) {
    ["abstract", "award", "bibtex"].forEach(function (name) {
      const expanded = publication.find("." + name + ".hidden.open").length > 0;
      publication.find(".links button." + name).attr("aria-expanded", String(expanded));
    });
  }

  // add toggle functionality to abstract, award and bibtex buttons
  $("a.abstract, button.abstract").click(function () {
    $(this).parent().parent().find(".abstract.hidden").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden.open").toggleClass("open");
    updateDisclosureButtons($(this).parent().parent());
  });
  $("a.award, button.award").click(function () {
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden.open").toggleClass("open");
    updateDisclosureButtons($(this).parent().parent());
  });
  $("a.bibtex, button.bibtex").click(function () {
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden").toggleClass("open");
    updateDisclosureButtons($(this).parent().parent());
  });
  $("a").removeClass("waves-effect waves-light");

  document.querySelectorAll("button.more-authors").forEach(function (button) {
    const authorList = button.closest(".author").querySelector(".more-authors-list");
    if (!authorList) return;

    button.addEventListener("click", function () {
      const expanded = button.getAttribute("aria-expanded") === "true";
      authorList.hidden = expanded;
      button.setAttribute("aria-expanded", String(!expanded));
      button.textContent = expanded ? button.dataset.collapsedLabel : button.dataset.expandedLabel;
    });
  });

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let jupyterTheme = determineComputedTheme();

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (jupyterTheme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });
});

$(document).ready(function () {
  const videos = Array.from(document.querySelectorAll(".publication-video-preview video[data-src]"));
  if (!videos.length || !("IntersectionObserver" in window)) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const inViewport = new WeakMap();
  const failedPlayback = new WeakSet();

  function shouldPlay(video) {
    return inViewport.get(video) && !document.hidden && !reducedMotion.matches && !failedPlayback.has(video);
  }

  function pausePreview(video) {
    video.pause();
    video.classList.remove("is-playing");
  }

  function updatePreview(video) {
    if (!shouldPlay(video)) {
      pausePreview(video);
      return;
    }

    if (!video.getAttribute("src")) video.src = video.dataset.src;
    const playback = video.play();
    if (playback) {
      playback.catch(function (error) {
        // A scroll or visibility change can interrupt an earlier play request.
        if (error.name === "AbortError") return;
        if (shouldPlay(video)) failedPlayback.add(video);
        pausePreview(video);
      });
    }
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        inViewport.set(entry.target, entry.isIntersecting);
        updatePreview(entry.target);
      });
    },
    { threshold: 0.05 }
  );

  videos.forEach(function (video) {
    video.addEventListener("playing", function () {
      if (shouldPlay(video)) video.classList.add("is-playing");
      else pausePreview(video);
    });
    video.addEventListener("pause", function () {
      video.classList.remove("is-playing");
    });
    video.addEventListener("error", function () {
      failedPlayback.add(video);
      pausePreview(video);
    });
    observer.observe(video);
  });

  function updatePreviews() {
    videos.forEach(updatePreview);
  }

  document.addEventListener("visibilitychange", updatePreviews);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", updatePreviews);
  else reducedMotion.addListener(updatePreviews);
});
