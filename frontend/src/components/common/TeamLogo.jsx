export default function TeamLogo({
    logo,
    team,
    size = 30
}) {
    return (
        <img
            src={logo}
            alt={team}
            width={size}
            height={size}
            className="rounded-full object-contain flex-shrink-0"
            onError={(e)=>{
                e.target.src="/logos/default-team.png";
            }}
        />
    );
}
