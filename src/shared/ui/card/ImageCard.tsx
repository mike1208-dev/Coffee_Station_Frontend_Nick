// Pictures load when scrolled near. Pass loading="eager" for a picture on the first screen.
export const ImageCard = ({src, alt, divStyle, imgStyle, loading = "lazy"} : {src : string, alt: string, divStyle: string, imgStyle: string, loading?: "lazy" | "eager"}) => {
    return (
        <div className={divStyle}>
            <img className={imgStyle}
                src={src} alt={alt} loading={loading}/>
        </div>
    );
}
