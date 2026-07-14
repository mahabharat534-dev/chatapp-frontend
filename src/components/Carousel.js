import React, { useState } from "react";

const Carousel = ({ images }) => {
    const [index, setIndex] = useState(0);

    if (!images || images.length === 0) return null;
    if (images.length === 1) {
        return <img src={images[0]} alt="post" style={styles.singleImage} />;
    }

    const prev = () => setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
    const next = () => setIndex((i) => (i === images.length - 1 ? 0 : i + 1));

    return (
        <div style={styles.wrapper}>
            <img src={images[index]} alt={`post-${index}`} style={styles.image} />

            <button style={{ ...styles.arrow, left: "8px" }} onClick={prev}>‹</button>
            <button style={{ ...styles.arrow, right: "8px" }} onClick={next}>›</button>

            <div style={styles.counter}>{index + 1}/{images.length}</div>

            <div style={styles.dots}>
                {images.map((_, i) => (
                    <span
                        key={i}
                        onClick={() => setIndex(i)}
                        style={{
                            ...styles.dot,
                            background: i === index ? "#25d366" : "rgba(255,255,255,0.6)",
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

const styles = {
    wrapper: {
        position: "relative",
        width: "100%",
        borderRadius: "8px",
        overflow: "hidden",
        marginBottom: "10px",
        background: "#000",
    },
    singleImage: {
        width: "100%",
        borderRadius: "8px",
        marginBottom: "10px",
        display: "block",
    },
    image: {
        width: "100%",
        maxHeight: "500px",
        objectFit: "contain",
        display: "block",
        background: "#000",
    },
    arrow: {
        position: "absolute",
        top: "50%",
        transform: "translateY(-50%)",
        background: "rgba(0,0,0,0.4)",
        color: "#fff",
        border: "none",
        borderRadius: "50%",
        width: "32px",
        height: "32px",
        fontSize: "20px",
        cursor: "pointer",
        lineHeight: "0",
    },
    counter: {
        position: "absolute",
        top: "8px",
        right: "8px",
        background: "rgba(0,0,0,0.5)",
        color: "#fff",
        fontSize: "12px",
        padding: "2px 8px",
        borderRadius: "10px",
    },
    dots: {
        position: "absolute",
        bottom: "8px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        gap: "6px",
    },
    dot: {
        width: "6px",
        height: "6px",
        borderRadius: "50%",
        cursor: "pointer",
    },
};

export default Carousel;