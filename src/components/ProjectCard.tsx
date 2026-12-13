type ProjectCardProps = {
  title: string;
  description: string;
  image: string;
  tech: string;
  link: string;
};

export default function ProjectCard({
  title,
  description,
  image,
  tech,
  link,
}: ProjectCardProps) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="block h-full text-black hover:text-black focus:outline-none focus:text-black active:text-black"
    >
      <div className="h-full flex flex-col bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
        <img src={image} alt={title} className="w-full h-48 object-cover shrink-0" />
        <div className="p-4 flex flex-col flex-1 justify-between">
          <p className="text-gray-900 text-center mb-3">{description}</p>
          <p className="text-sm text-center text-gray-500 mt-auto">{tech}</p>
        </div>
      </div>
    </a>
  );
}
