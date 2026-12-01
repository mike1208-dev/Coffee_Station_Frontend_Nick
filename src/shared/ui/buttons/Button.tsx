export const Button = ({content, className, type, onClick, disabled} : {content : string, className : string, type?: "button" | "submit", onClick?: () => void, disabled?: boolean}) => {
    return (
        <button type={type} className={`${className} disabled:opacity-50 disabled:cursor-not-allowed`} onClick={onClick} disabled={disabled}>{content}</button>
    );
}
