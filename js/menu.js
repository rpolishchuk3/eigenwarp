// A dropdown menu that looks the same in every browser and in both themes.
// It follows the keyboard rules of a normal list box.

let openMenu = null;
let nextId = 1;

function addPart(parent, tagName, className, text = "") {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

/**
 * Creates a menu inside the parent.
 *
 * options.label     what the menu is for, read out by screen readers
 * options.groups    [{ title, choices: [{ value, name, shortName }] }]. The
 *                   title can be empty. shortName is shown on phones.
 * options.value     the value chosen at the start, or null
 * options.placeholder  the text while nothing is chosen
 * options.onChoose  function that receives the chosen value
 *
 * Returns { getValue, setValue, setGroups }. These never call onChoose.
 */
export function createMenu(parent, options) {
  const button = addPart(parent, "button", "menu-button");
  button.type = "button";
  button.setAttribute("aria-haspopup", "listbox");
  button.setAttribute("aria-expanded", "false");
  const longText = addPart(button, "span", "menu-text");
  const shortText = addPart(button, "span", "menu-short-text");
  addPart(button, "span", "menu-arrow", "▾").setAttribute("aria-hidden", "true");

  const list = document.createElement("div");
  list.className = "menu-list";
  list.id = "menu-" + nextId;
  nextId = nextId + 1;
  list.tabIndex = -1;
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", options.label);
  button.setAttribute("aria-controls", list.id);

  let value = options.value;
  let choices = [];
  let items = [];
  let activeIndex = 0;
  let typedText = "";
  let typedTimer = null;

  function showChosen() {
    const chosen = choices.find((choice) => choice.value === value);
    let name = options.placeholder || "";
    let shortName = name;
    if (chosen) {
      name = chosen.name;
      shortName = chosen.shortName || chosen.name;
    }
    longText.textContent = name;
    shortText.textContent = shortName;
    button.setAttribute("aria-label", options.label + ": " + name);
    items.forEach((item, index) => item.setAttribute("aria-selected", String(choices[index].value === value)));
  }

  function setActive(index) {
    activeIndex = Math.min(Math.max(index, 0), items.length - 1);
    items.forEach((item, position) => item.classList.toggle("is-active", position === activeIndex));
    if (items.length > 0) {
      list.setAttribute("aria-activedescendant", items[activeIndex].id);
      items[activeIndex].scrollIntoView({ block: "nearest" });
    }
  }

  function close(returnsFocus) {
    list.remove();
    button.setAttribute("aria-expanded", "false");
    openMenu = null;
    if (returnsFocus) {
      button.focus();
    }
  }

  function choose(index) {
    value = choices[index].value;
    showChosen();
    close(true);
    options.onChoose(value);
  }

  /**
   * Puts the list under the button, or above it when there is more room.
   */
  function placeList() {
    const MARGIN = 8;
    const bounds = button.getBoundingClientRect();
    const spaceBelow = window.innerHeight - bounds.bottom - 2 * MARGIN;
    const spaceAbove = bounds.top - 2 * MARGIN;
    list.style.minWidth = bounds.width + "px";

    if (spaceBelow >= Math.min(list.scrollHeight, 240) || spaceBelow >= spaceAbove) {
      list.style.maxHeight = spaceBelow + "px";
      list.style.top = bounds.bottom + 4 + "px";
    } else {
      list.style.maxHeight = spaceAbove + "px";
      list.style.bottom = window.innerHeight - bounds.top + 4 + "px";
    }
    const rightLimit = window.innerWidth - list.offsetWidth - MARGIN;
    list.style.left = Math.max(MARGIN, Math.min(bounds.left, rightLimit)) + "px";
  }

  function open() {
    if (openMenu !== null) {
      openMenu.close(false);
    }
    list.removeAttribute("style");
    document.body.append(list);
    placeList();
    button.setAttribute("aria-expanded", "true");
    openMenu = { button: button, list: list, close: close };
    list.focus();
    setActive(Math.max(0, choices.findIndex((choice) => choice.value === value)));
  }

  /**
   * Jumps to the next choice that starts with the typed letters.
   */
  function handleTyping(letter) {
    clearTimeout(typedTimer);
    typedText = typedText + letter.toLowerCase();
    typedTimer = setTimeout(() => { typedText = ""; }, 600);
    const found = choices.findIndex((choice) => choice.name.toLowerCase().startsWith(typedText));
    if (found !== -1) {
      setActive(found);
    }
  }

  function handleListKey(event) {
    if (event.key === "Tab") {
      close(true);
      return;
    }
    if (event.key === "ArrowDown") {
      setActive(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      setActive(activeIndex - 1);
    } else if (event.key === "Home") {
      setActive(0);
    } else if (event.key === "End") {
      setActive(items.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      choose(activeIndex);
    } else if (event.key === "Escape") {
      close(true);
    } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
      handleTyping(event.key);
    } else {
      return;
    }
    event.preventDefault();
  }

  function setGroups(groups) {
    list.replaceChildren();
    choices = [];
    items = [];
    for (const group of groups) {
      if (group.title) {
        addPart(list, "div", "menu-group", group.title);
      }
      for (const choice of group.choices) {
        const index = choices.length;
        const item = addPart(list, "div", "menu-item", choice.name);
        item.id = list.id + "-" + index;
        item.setAttribute("role", "option");
        item.addEventListener("click", () => choose(index));
        item.addEventListener("pointermove", () => {
          if (activeIndex !== index) {
            setActive(index);
          }
        });
        choices.push(choice);
        items.push(item);
      }
    }
    showChosen();
  }

  button.addEventListener("click", () => {
    if (openMenu !== null && openMenu.button === button) {
      close(true);
    } else {
      open();
    }
  });
  button.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open();
    }
  });
  list.addEventListener("keydown", handleListKey);
  setGroups(options.groups);

  return {
    getValue: () => value,
    setValue: (newValue) => {
      value = newValue;
      showChosen();
    },
    setGroups: setGroups,
  };
}

// Any click, scroll or size change outside the open list closes it.
function closeOnOutsideEvent(event) {
  if (openMenu === null) {
    return;
  }
  const isInside = event.target instanceof Node && (openMenu.list.contains(event.target) || openMenu.button.contains(event.target));
  if (!isInside) {
    openMenu.close(false);
  }
}

document.addEventListener("pointerdown", closeOnOutsideEvent);
document.addEventListener("scroll", closeOnOutsideEvent, true);
window.addEventListener("resize", closeOnOutsideEvent);
window.addEventListener("hashchange", closeOnOutsideEvent);
