import Api from "../utils/Api.js";
import "./index.css";
import {
  hideInputError,
  disableButton,
  enableValidation,
  settings,
} from "../scripts/validation.js";
const profileModal = document.querySelector("#profile-modal");
const editButton = document.querySelector(".profile__edit-button");
const cardTemplate = document
  .querySelector("#card-template")
  .content.querySelector(".card");
const api = new Api({
  baseUrl: "https://around-api.en.tripleten-services.com/v1",
  headers: {
    authorization: "5bad1715-ef45-4329-b039-f282eb9114f2",
    "Content-Type": "application/json",
  },
});
const cardsList = document.querySelector(".cards__list");
const postModal = document.querySelector("#post-modal");
const imageInput = postModal.querySelector("#post-image-input");
const captionInput = postModal.querySelector("#post-caption-input");
const newPostButton = document.querySelector(".profile__post-button");
const nameInput = profileModal.querySelector("#profile-name-input");
const profileName = document.querySelector(".profile__name");
const jobInput = profileModal.querySelector("#profile-description-input");
const job = document.querySelector(".profile__description");
const imageModal = document.querySelector("#image-modal");
const modalCaption = imageModal.querySelector(".modal__caption");
const modalImage = imageModal.querySelector(".modal__image");
const avatar = document.querySelector(".profile__avatar");
const delModal = document.querySelector("#delete-modal");
const modalDelBtn = delModal.querySelector(".modal__delete__confirm");
const modalDelCancel = delModal.querySelector(".modal__delete__cancel");
const avatarModal = document.querySelector("#avatar-modal");
const avatarEditBtn = document.querySelector(".profile__avatar-btn");
const profileAvatar = document.querySelector(".profile__avatar");
const avatarInput = avatarModal.querySelector("#avatar-image-input");

api
  .updatePage()
  .then(([getUserInfo, getInitialCards]) => {
    profileName.textContent = getUserInfo.name;
    job.textContent = getUserInfo.about;
    avatar.src = getUserInfo.avatar;
    avatar.alt = getUserInfo.name;
    getInitialCards.forEach(function (data) {
      const cardElement = getCardElement(data);

      cardsList.append(cardElement);
    });
  })
  .catch((err) => {
    console.error("Failed to update page:", err);
  });

function getCardElement(data) {
  const cardElement = cardTemplate.cloneNode(true);
  const cardTitle = cardElement.querySelector(".card__description");
  const cardImage = cardElement.querySelector(".card__image");
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(".card__delete-button");

  deleteButton.addEventListener("click", () => {
    openModal(delModal);
    activeDeleteHandler = deleteHandler(data, cardElement);
    modalDelBtn.addEventListener("click", activeDeleteHandler);
    modalDelCancel.addEventListener("click", handleCancel);
  });
  if (data.isLiked) {
    likeButton.classList.add("card__like-button_active");
  } else {
    likeButton.classList.remove("card__like-button_active");
  }
  likeButton.addEventListener("click", () => {
    const isLiked = likeButton.classList.contains("card__like-button_active");
    if (isLiked) {
      api
        .removeLike(data._id)
        .then((res) => {
          likeButton.classList.remove("card__like-button_active");
        })
        .catch((err) => {
          console.error("Failed to unlike post:", err);
        });
    } else {
      api
        .addLike(data._id)
        .then((res) => {
          likeButton.classList.add("card__like-button_active");
        })
        .catch((err) => {
          console.error("Failed to like post:", err);
        });
    }
  });

  cardImage.addEventListener("click", () => {
    openModal(imageModal);
    modalImage.src = data.link;
    modalImage.alt = data.name;
    modalCaption.textContent = data.name;
  });

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardTitle.textContent = data.name;
  return cardElement;
}

avatarEditBtn.addEventListener("click", () => {
  openModal(avatarModal);
});

const deleteHandler = (data, cardElement) => {
  const handleDelete = () => {
    const cardId = data._id;
    const element = cardElement;
    modalDelBtn.textContent = "Deleting...";
    api
      .deleteCard(cardId)
      .then((res) => {
        element.remove();
        closeModal(delModal);
      })

      .catch((err) => {
        console.error("Failed to delete a post:", err);
      })
      .finally(() => {
        modalDelBtn.textContent = "Delete";
      });
  };

  return handleDelete;
};

let activeDeleteHandler = null;

const handleCancel = () => {
  closeModal(delModal);
};

function handleEscape(evt) {
  if (evt.key === "Escape") {
    const openModal = document.querySelector(".modal_is-opened");

    if (openModal) {
      closeModal(openModal);
    }
  }
}

function openModal(modal) {
  modal.classList.add("modal_is-opened");
  document.addEventListener("keydown", handleEscape);
}

function closeModal(modal) {
  if (activeDeleteHandler) {
    modalDelBtn.removeEventListener("click", activeDeleteHandler);
    activeDeleteHandler = null;
  }
  postModal.removeEventListener("submit", handlePostFormSubmit);
  modalDelCancel.removeEventListener("click", handleCancel);
  modal.classList.remove("modal_is-opened");
  document.removeEventListener("keydown", handleEscape);
}

editButton.addEventListener("click", function () {
  openModal(profileModal);
  nameInput.value = profileName.textContent;
  jobInput.value = job.textContent;
  hideInputError(profileModal, jobInput, settings);
  hideInputError(profileModal, nameInput, settings);
});

function handleCloseBtn() {
  const closeButtons = document.querySelectorAll(
    ".modal__close-button, .modal__image_close, .modal__del__close-button"
  );
  closeButtons.forEach((button) => {
    const modal = button.closest(".modal");
    button.addEventListener("click", () => closeModal(modal));
  });
}

handleCloseBtn();

newPostButton.addEventListener("click", function () {
  postModal.addEventListener("submit", handlePostFormSubmit);
  openModal(postModal);
});

function handleprofileModalSubmit(evt) {
  evt.preventDefault();
  const profileValues = {
    name: nameInput.value,
    about: jobInput.value,
  };
  const form = evt.target;
  const submitButton = form.querySelector(".modal__submit-button");
  submitButton.textContent = "Saving...";
  api
    .updateUserInfo(profileValues)
    .then(() => {
      profileName.textContent = nameInput.value;
      job.textContent = jobInput.value;
      evt.target.reset();
      disableButton(submitButton, settings);
      closeModal(profileModal);
    })

    .catch((err) => {
      console.error("Failed to update user Info:", err);
    })
    .finally(() => {
      submitButton.textContent = "Save";
    });
}

function handleAvatarModalSubmit(evt) {
  evt.preventDefault();
  const form = evt.target;
  const submitButton = form.querySelector(".modal__submit-button");
  submitButton.textContent = "Saving...";
  api
    .updateAvatar(avatarInput.value)
    .then(() => {
      profileAvatar.src = avatarInput.value;
      evt.target.reset();
      disableButton(submitButton, settings);
      closeModal(avatarModal);
    })
    .catch((err) => {
      console.error("Failed to upload avatar:", err);
    })
    .finally(() => {
      submitButton.textContent = "Save";
    });
}
avatarModal.addEventListener("submit", handleAvatarModalSubmit);
profileModal.addEventListener("submit", handleprofileModalSubmit);

function handlePostFormSubmit(evt) {
  evt.preventDefault();
  const inputValues = {
    name: captionInput.value,
    link: imageInput.value,
  };
  const form = evt.target;
  const submitButton = form.querySelector(".modal__submit-button");
  submitButton.textContent = "Saving...";
  api
    .addCard(inputValues)
    .then((res) => {
      const cardElement = getCardElement(res);
      cardsList.prepend(cardElement);
      evt.target.reset();
      disableButton(submitButton, settings);
      closeModal(postModal);
    })
    .catch((err) => {
      console.error("Failed to create a post:", err);
    })
    .finally(() => {
      submitButton.textContent = "Save";
    });
}

const modalOverlay = document
  .querySelectorAll(".modal")
  .forEach((modalOverlay) => {
    modalOverlay.addEventListener("click", function (evt) {
      if (evt.target === modalOverlay) {
        closeModal(modalOverlay);
      }
    });
  });

enableValidation(settings);
