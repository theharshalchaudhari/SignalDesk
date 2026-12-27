"use client";

export default function TeamPreview() {
  const members = [
    {
      name: "Alex Morgan",
      role: "Incident lead",
      initials: "AM",
      color: "bg-[#7054d9]",
    },
    {
      name: "Jamie Chen",
      role: "On-call engineer",
      initials: "JC",
      color: "bg-[#a34c94]",
    },
    {
      name: "Taylor Reed",
      role: "Service owner",
      initials: "TR",
      color: "bg-[#277e88]",
    },
  ];

  return (
    <article className="rounded-[22px] mt-4 border border-[#37363e] bg-[#232229] p-5">
      <h2 className="text-sm font-medium text-white">Response team</h2>
      <div className="mt-4 divide-y divide-white/[0.07]">
        {members.map((member) => (
          <div key={member.name} className="flex items-center gap-3 py-3">
            <span
              className={`flex size-9 items-center justify-center rounded-full text-[10px] font-semibold text-white ${member.color}`}
            >
              {member.initials}
            </span>
            <div>
              <p className="text-xs text-white">{member.name}</p>
              <p className="mt-1 text-[10px] text-white/50">{member.role}</p>
            </div>
            <span className="ml-auto size-2 rounded-full bg-emerald-400" />
          </div>
        ))}
      </div>
    </article>
  );
}