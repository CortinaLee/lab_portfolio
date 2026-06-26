function showImage(imageName) {
    const fullImage = document.getElementById("full-image");
    const thumbnailImages = document.querySelectorAll(".thumbnail");

    let fullImagePath = "";
    let altText = "";

    thumbnailImages.forEach((thumbnail) => {
        if (thumbnail.src.includes(imageName)) {
            fullImagePath = thumbnail.dataset.fullImage;
            altText = thumbnail.alt;
        }
    });

    if (fullImagePath) {
        fullImage.src = fullImagePath;
        fullImage.alt = altText;
    }
}
