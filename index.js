const playerList = document.querySelector("#players-list");
const loadingMsg = document.querySelector("#loading");
const currBits = document.querySelector("#currBits");
const boughtAbilities = document.querySelector("#boughtAbilities");
const itemContainer = document.querySelector(".item__container");

let currentProfile = {};
let abilitiesCatalogue = [];

const loadProfile = async () => {
  try {
    const res = await fetch("./playerProfile.json", { cache: "no-store" });
    currentProfile = await res.json();

    currBits.innerText = currentProfile.bits;
    boughtAbilities.innerHTML = "";
    currentProfile.unlockedAbilities.forEach((ability) => {
      const abilityCard = `
        <li>
            ${ability}
            <button class="delete__btn" data-name="${ability}">X</button>
        </li>`;
      boughtAbilities.insertAdjacentHTML("beforeend", abilityCard);
    });

    setTimeout(() => {
      currentProfile.unlockedAbilities.forEach((ability) => {
        const cardInShop = document.querySelector(
          `.item[data-name="${ability}"]`,
        );
        if (cardInShop) {
          const btn = cardInShop.querySelector(".item__btn");
          btn.innerText = "Upgrade later";
          btn.disabled = true;
          btn.style.backgroundColor = "#475569";
          btn.style.cursor = "not-allowed";
        }
      });
    }, 100);
  } catch (error) {
    console.log("Network error:", error);
  }
};

playerList.addEventListener("click", (e) => {
  if (e.target.classList.contains("card__button")) {
    const cardParent = e.target.closest(".card");
    const wasActive = cardParent.classList.contains("card--active");
    const cards = document.querySelectorAll(".card");
    const changeBtns = document.querySelectorAll(".card__button");

    cards.forEach((card) => {
      card.classList.remove("card--active");
    });

    changeBtns.forEach((btn) => {
      btn.innerText = "Choose Player";
    });

    if (!wasActive) {
      cardParent.classList.add("card--active");
      e.target.innerText = "Deselect";
    }
  }
});

const getData = async () => {
  const url = "https://jsonplaceholder.typicode.com/users";
  loadingMsg.style.display = "block";
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }
    const data = await response.json();
    const firstThree = data.slice(0, 3);

    firstThree.forEach((element) => {
      const cardHTML = `
            <div id="${element.id}" class="card">
                <div class="card__player-info">
                    <div class="card__image">
                        <img src="https://i.pravatar.cc/150?img=${element.id} " alt="avatar image">
                    </div>
                    <div class="card__title"> <p>${element.username}</p></div>
                </div>
        
                <button class="card__button">Choose Player</button>
            </div>
            `;
      playerList.insertAdjacentHTML("beforeend", cardHTML);
    });

    loadingMsg.style.display = "none";
  } catch (error) {
    loadingMsg.innerText = "Cannot load data. Please come back later.";
    loadingMsg.style.color = "red";
    console.log("Network error:", error);
  }
};
getData();

itemContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("item__btn")) {
    const itemParent = e.target.closest(".item");
    buyAbility(itemParent.dataset.name, itemParent.dataset.price);
  }
});

const getAbilities = async () => {
  try {
    const abilitiesRes = await fetch("./abilities.json");
    const abilitiesData = await abilitiesRes.json();
    abilitiesCatalogue = abilitiesData;

    abilitiesData.forEach((item) => {
      const itemCard = `
                <div id="${item.id}" class="item" data-name="${item.name}" data-price="${item.cost}">
                    <p class="item__name">${item.name}</p>
                    <span class="item__price">$${item.cost}</span>
                    <p class="item__desc">${item.desc}</p>
                    <button class="item__btn">Buy</button>
                </div>
            `;
      itemContainer.insertAdjacentHTML("beforeend", itemCard);
    });

    const isActive = abilitiesData.filter((item) => item.type === "active");
  } catch (error) {
    console.log("Network error:", error);
  }
};
getAbilities();

const saveProgress = async () => {
  const playerStats = {
    matchesWon: 12,
    totalBitsSpent: 450,
  };

  try {
    const url = "https://jsonplaceholder.typicode.com/posts";
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(playerStats),
    });

    const data = await res.json();
  } catch (error) {
    console.log("Network error:", error);
  }
};
saveProgress();

let unlockAbilities = [];
const unlockAbility = async () => {
  try {
    const res = await fetch("./abilities.json");
    const data = await res.json();
    const findAbility = data.find((ability) => ability.name === "Teleport");
    unlockAbilities.push(findAbility);
  } catch (error) {
    console.log("Network error:", error);
  }
};
unlockAbility();

const buyAbility = async (abilityName, abilityPrice) => {
  if (currentProfile.unlockedAbilities.includes(abilityName)) {
    currBits.innerText = "Already owned!";
    return;
  }

  if (currentProfile.bits >= Number(abilityPrice)) {
    currentProfile.bits = currentProfile.bits - Number(abilityPrice);
    currentProfile.unlockedAbilities.push(abilityName);
  } else {
    currBits.innerText = `${currentProfile.bits} - not enough money`;
    return;
  }

  const putResponse = await fetch("./server.php", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(currentProfile),
  });
  const putData = await putResponse.json();

  currBits.innerText = putData.bits;
  boughtAbilities.innerHTML = "";

  putData.unlockedAbilities.forEach((ability) => {
    const abilityCard = `
                    <li>
                        ${ability}
                        <button class="delete__btn" data-name="${ability}">X</button>
                    </li>
                
            `;
    boughtAbilities.insertAdjacentHTML("beforeend", abilityCard);
  });

  const purchasedCard = document.querySelector(
    `.item[data-name="${abilityName}"]`,
  );
  if (purchasedCard) {
    const btn = purchasedCard.querySelector(".item__btn");
    btn.innerText = "Upgrade later";
    btn.disabled = true;
    btn.style.backgroundColor = "#475569"; // O culoare ștearsă
    btn.style.cursor = "not-allowed";
  }
};

const sellAbility = async (abilityName) => {
  const found = abilitiesCatalogue.find((item) => item.name === abilityName);
  const refund = found ? found.cost : 0;

  currentProfile.bits = currentProfile.bits + refund;
  currentProfile.unlockedAbilities = currentProfile.unlockedAbilities.filter(
    (name) => name !== abilityName,
  );

  const putResponse = await fetch("./server.php", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    // body: JSON.stringify(currentProfile),
  });
  const putData = await putResponse.json();

  currBits.innerText = putData.bits;
  boughtAbilities.innerHTML = "";

  putData.unlockedAbilities.forEach((ability) => {
    const abilityCard = `
            <li>
                ${ability}
                <button class="delete__btn" data-name="${ability}">X</button> 
            </li>
        `;
    boughtAbilities.insertAdjacentHTML("beforeend", abilityCard);
  });

  const refundedCard = document.querySelector(
    `.item[data-name="${abilityName}"]`,
  );
  if (refundedCard) {
    const btn = refundedCard.querySelector(".item__btn");
    btn.innerText = "Buy";
    btn.disabled = false;
    btn.style.backgroundColor = "";
    btn.style.cursor = "pointer";
  }
};

boughtAbilities.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete__btn")) {
    const nameToDelete = e.target.dataset.name;
    sellAbility(nameToDelete);
  }
});

loadProfile();

// Test pentru lucrul pe ramuri
