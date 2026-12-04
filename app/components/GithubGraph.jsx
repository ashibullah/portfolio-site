import Image from "next/image";

export default function GitHubGraph() {
  return (
    <div className="w-full max-w-4xl mx-auto mt-10 mb-20 px-4">
      <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-200">
        Contributions in the last year
      </h2>

      <div className="rounded-lg border border-gray-300 dark:border-[#30363d] bg-white dark:bg-transparent p-4">
        <Image
          src="https://ghchart.rshah.org/39d353/ashibullah"
          alt="Ashib Ullah GitHub Contribution Chart"
          width={896}
          height={112}
          className="w-full h-auto"
          unoptimized
        />

        <div className="flex justify-end items-center gap-2 mt-3 text-xs text-gray-600 dark:text-gray-400">
          <span>Less</span>
          <div className="w-3 h-3 bg-[#ebedf0] rounded-sm"></div>
          <div className="w-3 h-3 bg-[#9be9a8] rounded-sm"></div>
          <div className="w-3 h-3 bg-[#40c463] rounded-sm"></div>
          <div className="w-3 h-3 bg-[#30a14e] rounded-sm"></div>
          <div className="w-3 h-3 bg-[#216e39] rounded-sm"></div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
