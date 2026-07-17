//Maxwell Chu's js for Portfolio Website 
//Last Updated 7/14/26

let homeData = [];
let projectsData = [];
let workData = [];
let resumeData = [];
let currentPage = [];
let carouselCount = 0;
let carouselItemCount = 3;

//When the window fully loads/reloads, will call appropriate functions to initialize webpage
window.onload = async (e) => {
    await setup();
    updateCarouselItemCount();
    if(window.location.hash === '#projects') {
        switchPage("Projects");
    } else if(window.location.hash === '#work') {
        switchPage("Work");
    } else if(window.location.hash === '#resume') {
        switchPage("Resume");
    } else {
        switchPage("Home");
    }
};

//Window resize event updates number of displayed carousel items and preserves current slide position for each carousel
window.addEventListener("resize", () => {
    const previousCount = carouselItemCount;
    updateCarouselItemCount();
    if (previousCount !== carouselItemCount) {
        const carouselStates = [];
        for (let i = 0; i < carouselCount; i++) {
            carouselStates.push(getCurrentCarouselIndex(`carousel-${i}`));
        }
        loadPage();
        requestAnimationFrame(() => {
            carouselStates.forEach((slide, i) => {
                setCurrentCarouselIndex(`carousel-${i}`, slide);
            });
        });
    }
});

//setup() gathers and sorts 'data.json' content into seperate arrays pertaining to each section
async function setup() {
    try {
        const response = await fetch('data.json');
        if(!response.ok) {
            throw new Error('Connection error');
        }
        const json = await response.json();
        for (let section in json) {
            if (section === "home") {
                homeData = json[section];
            } else if (section === "projects") {
                projectsData = json[section];
            } else if (section === "work") {
                workData = json[section];
            } else if (section === "resume") {
                resumeData = json[section];
            }
        }
    } catch (err) {
        console.log('Error:', err);
    }
};

//switchPage() determines which section of the portfolio the user would like to view
//'section' parameter varies on which button is pressed on the side navbar
function switchPage(section) {
    const sections = {
        Home: homeData,
        Projects: projectsData,
        Work: workData,
        Resume: resumeData
    };
    currentPage = sections[section] || homeData;
    loadPage();
}

//loadPage() actually loads the page based on the parameter picked by the user's button click in the sidebar
function loadPage() {
    updateCarouselItemCount();
    const div = document.getElementById("mainDiv");
    div.innerHTML = "";
    carouselCount = 0;
    currentPage.forEach(item => {
        if (item.html) {
            let element = document.createElement(item.html);
            element.innerHTML = item.content;
            if(item.html === "embed") {
                element.setAttribute("src", item.content);
            }
            div.appendChild(element);
        } else if (item.section) {
            let section = document.createElement("section");
            div.appendChild(section);
            item.section.forEach(subItem => {
                if (subItem.carousel) {
                    createCarousel(subItem.carousel, section);
                } else {
                    let subElement = document.createElement(subItem.html);
                    section.classList.add('imageless');
                    if(subItem.html === "a") {
                        subElement.setAttribute("href", subItem.href || subItem.content);
                        subElement.setAttribute("target", "_blank");
                    } else if(subItem.html === "img") {
                        subElement.setAttribute("src", subItem.content);
                        section.classList.remove("imageless");
                    }
                    subElement.innerHTML = subItem.content;
                    section.appendChild(subElement);
                }
            });
        }
    });
};

//createCarousel() is responsible for creating the carousel element within a section on a page
//'carouselItems' parameter is an array of all the items within the carousel
//'parentElement' parameter is responsible for holding the carousel structure
function createCarousel(carouselItems, parentElement) {
    const carouselId = `carousel-${carouselCount++}`;
    const carousel = document.createElement("div");
    carousel.classList.add("carousel", "slide");
    carousel.id = carouselId;
    carousel.dataset.bsRide = "carousel";
    const carouselInner = document.createElement("div");
    carouselInner.classList.add("carousel-inner", "d-flex");
    for (let i = 0; i < carouselItems.length; i += carouselItemCount) {
        const carouselItem = document.createElement("div");
        carouselItem.classList.add("carousel-item");
        if (i === 0) {
            carouselItem.classList.add("active");
        }
        const imageContainer = document.createElement("div");
        imageContainer.classList.add("d-flex", "justify-content-center");
        for (let j = 0; j < carouselItemCount; j++) {
            const displayIndex = i + j;
            if (displayIndex >= carouselItems.length) {
                break;
            }
            imageContainer.appendChild(
                createCarouselCard(
                    carouselItems[displayIndex],
                    displayIndex
                )
            );
        }
        carouselItem.appendChild(imageContainer);
        carouselInner.appendChild(carouselItem);
    }
    carousel.append(
        carouselInner,
        createCarouselControl(carouselId, "prev"),
        createCarouselControl(carouselId, "next")
    );
    parentElement.appendChild(carousel);
}

//createCarouselCard() creates the indivudal card for the carousel
//'item' parameter contains data for the image, caption, and optional link information
//'index' parameter is for generating fallback alt text and captions
function createCarouselCard(item, index) {
    const wrapper = document.createElement("div");
    wrapper.classList.add("img-wrapper");
    const container = item.link
        ? document.createElement("a")
        : document.createElement("div");
    if (item.link) {
        container.href = item.link;
        container.target = "_blank";
        container.rel = "noopener noreferrer";
    }
    const img = document.createElement("img");
    img.classList.add("rounded");
    img.src = item.content;
    img.alt = item.caption || `Slide ${index + 1}`;
    const caption = document.createElement("p");
    caption.classList.add("caption");
    caption.textContent = item.caption || `Slide ${index + 1}`;
    container.append(img, caption);
    wrapper.appendChild(container);
    return wrapper;
}

//createCarouselControl() generates the previous and next buttons of the carousel
//'carouselId' parameter identifies the carousel the associated controls belong to
//'direction' paramter determines whether the button moves the carousel in the desired path
function createCarouselControl(carouselId, direction) {
    const button = document.createElement("button");
    button.classList.add(`carousel-control-${direction}`);
    button.type = "button";
    button.dataset.bsTarget = `#${carouselId}`;
    button.dataset.bsSlide = direction;
    button.innerHTML = `
        <span class="carousel-control-${direction}-icon" aria-hidden="true"></span>
        <span class="visually-hidden">
            ${direction === "prev" ? "Previous" : "Next"}
        </span>
    `;
    return button;
}

//updateCarouselItemCount() determines how many items are in a carousel, depending on current window width
function updateCarouselItemCount() {
    if (window.innerWidth <= 650) {
        carouselItemCount = 1;
    } else if (window.innerWidth <= 1000) {
        carouselItemCount = 2;
    } else {
        carouselItemCount = 3;
    }
}

//getCurrentCarouselIndex() returns the index of the currently active carousel slide
//'carouselId' parameter identifies which carousel to check
function getCurrentCarouselIndex(carouselId) {
    const carousel = document.getElementById(carouselId);
    if (!carousel) {
        return 0;
    }
    const items = carousel.querySelectorAll(".carousel-item");
    return [...items].findIndex(item => item.classList.contains("active"));
}

//setCurrentCarouselIndex() moves the carousel to the specified slide
//'carouselId' parameter identifies which carousel to update
//'index' parameter determines which slide should be displayed
function setCurrentCarouselIndex(carouselId, index) {
    const carousel = document.getElementById(carouselId);
    if (!carousel) {
        return;
    }
    const bootstrapCarousel = bootstrap.Carousel.getOrCreateInstance(carousel);
    bootstrapCarousel.to(index);
}