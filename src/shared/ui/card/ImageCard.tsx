export const ImageCard = ({src, alt, divStyle, imgStyle} : {src : string, alt: string, divStyle: string, imgStyle: string}) => {
    return (
        <div className={divStyle}>
            <img className={imgStyle}
                src={src} alt={alt}/>
        </div>
    );
}