import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function ChordChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return;
    }

    const width = 600;
    const height = 600;
    const innerRadius = Math.min(width, height) * 0.3;
    const outerRadius = innerRadius + 30;

    const uniqueNodes = Array.from(
      new Set([...data.map((d) => d.source), ...data.map((d) => d.target)])
    );
    const nodeIndex = new Map(uniqueNodes.map((name, i) => [name, i]));
    const matrix = Array.from({ length: uniqueNodes.length }, () =>
      Array(uniqueNodes.length).fill(0)
    );

    data.forEach((d) => {
      const i = nodeIndex.get(d.source);
      const j = nodeIndex.get(d.target);
      matrix[i][j] += d.value;
    });

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const g = svg
      .append("g")
      .attr("transform", `translate(${width / 2},${height / 2})`);

    const chordGenerator = d3.chordDirected().padAngle(0.05).sortSubgroups(d3.descending);
    const arc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius);
    const ribbon = d3.ribbon().radius(innerRadius).source((d) => d.source).target((d) => d.target);

    const chordData = chordGenerator(matrix);
    const chords = chordData.filter((d) => d.source.value > 0 && d.target.value > 0);
    const chordGroups = chordData.groups;
    const color = d3.scaleOrdinal(d3.schemeCategory10);

    g.append("g")
      .selectAll("g")
      .data(chordGroups)
      .join("g")
      .append("path")
      .attr("fill", (d) => color(d.index))
      .attr("stroke", (d) => d3.rgb(color(d.index)).darker())
      .attr("d", arc);

    g.append("g")
      .attr("fill-opacity", 0.67)
      .selectAll("path")
      .data(chords)
      .join("path")
      .attr("d", ribbon)
      .attr("fill", (d) => color(d.source.index))
      .attr("stroke", (d) => d3.rgb(color(d.source.index)).darker());

    g.append("g")
      .attr("font-size", 10)
      .attr("font-family", "sans-serif")
      .selectAll("g")
      .data(chordGroups)
      .join("g")
      .attr("transform", (d) => `rotate(${((d.startAngle + d.endAngle) / 2) * (180 / Math.PI) - 90})`)
      .append("text")
      .attr("x", outerRadius + 30)
      .attr("dy", "0.35em")
      .attr("text-anchor", (d) => ((d.startAngle + d.endAngle) / 2 > Math.PI ? "end" : null))
      .attr("transform", (d) => {
        const angle = (d.startAngle + d.endAngle) / 2;
        return angle > Math.PI ? "rotate(180) translate(-2)" : "translate(2)";
      })
      .text((d) => uniqueNodes[d.index]);
  }, [data]);

  return (
    <svg
      ref={svgRef}
      style={{
        width: "100%",
        height: "auto",
        minHeight: "400px",
      }}
    />
  );
}
