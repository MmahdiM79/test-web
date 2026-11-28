/* Pose line-drawing (ported from the previous version): vector outlines drawn with a pencil, plus spark accents. */
(() => {
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => value * value * (3 - 2 * value);
  const phase = (value, start, end) => smooth(clamp((value - start) / (end - start)));

  const artwork = {
    0: [
      ["M 118 30 C 120 26 117 24 114 24 C 117 17 109 14 102 17 C 100 13 94 13 89 17 C 83 18 81 21 82 25 C 76 26 76 32 78 34 C 72 38 73 43 79 45 C 76 49 81 53 86 53 C 90 53 92 50 93 47 C 99 48 103 45 104 41 C 109 41 110 37 110 34 C 113 36 119 34 118 30", "M 113 35 C 116 41 117 46 114 48 C 114 54 106 62 101 56 L 98 64 C 95 68 90 64 87 61 L 89 52", "M 84 36 Q 87 31 90 36 M 95 25 Q 99 22 102 26 M 105 20 Q 108 17 110 22 M 106 44 L 108 45 M 107 51 Q 109 53 111 51"],
      ["M 87 62 C 75 61 69 68 63 77 L 50 108 L 58 112 L 72 90 C 68 105 67 115 66 123 C 77 127 95 129 109 123 C 109 114 107 100 105 88 C 112 98 122 110 133 98 C 138 93 143 84 146 75 L 131 70 L 119 86 C 115 74 105 66 98 64", "M 51 106 C 45 109 40 127 37 137 C 34 149 50 150 58 147 L 66 122 C 64 116 60 112 55 111 M 39 122 L 59 128 M 46 129 Q 47 135 51 131", "M 65 124 C 57 148 47 174 35 201 C 44 208 60 212 72 211 L 92 166 L 112 217 C 121 215 135 207 142 199 L 107 126 M 72 127 Q 73 143 91 166", "M 42 207 C 38 211 35 217 39 220 C 49 226 69 231 77 228 C 84 226 78 217 72 211 M 118 216 L 125 228 C 141 222 157 215 160 210 C 163 201 150 199 143 203 L 136 208"],
      ["M 130 70 L 134 65 L 133 61 C 132 58 134 56 137 56 L 149 57 C 152 58 151 61 148 62 C 150 66 148 69 143 69 L 140 75", "M 137 57 L 137 53 L 149 53 L 149 57 M 137 65 L 139 68 L 147 68 M 135 51 C 135 46 150 46 151 50 C 152 54 136 55 135 51"]
    ],
    2: [
      ["M 85 26 C 91 28 86 34 81 33 C 81 39 74 41 69 40 C 68 46 63 49 58 46 C 55 49 48 48 45 44 C 42 40 44 37 48 34 C 44 31 49 27 51 27 C 48 23 54 18 59 18 C 63 13 68 13 73 18 C 80 14 86 18 85 26", "M 81 34 C 85 43 83 51 77 55 C 74 57 70 53 67 51 L 67 58 C 64 60 59 60 56 58 L 58 47", "M 52 25 Q 55 21 58 25 M 61 35 Q 65 32 68 35 M 69 24 Q 72 21 76 25 M 78 43 L 79 44 M 75 49 Q 78 52 79 49"],
      ["M 57 58 C 48 57 44 60 43 72 C 42 84 40 95 44 99 L 45 113 C 55 117 70 117 82 113 L 80 89 C 87 96 94 101 103 94 C 107 91 112 82 116 73 L 105 63 L 91 79 C 86 68 77 63 68 59 M 49 72 Q 50 81 49 89", "M 46 115 L 33 212 C 39 216 50 217 57 215 L 59 147 L 61 216 C 69 218 81 216 87 212 L 83 113 M 57 136 L 59 147", "M 36 212 C 34 215 34 223 38 224 C 43 226 52 225 57 224 L 58 218 M 60 215 C 58 219 59 224 63 225 C 73 227 96 224 97 219 C 97 213 92 212 86 212 L 74 217"],
      ["M 105 63 L 100 60 C 97 58 100 50 105 47 L 107 45 L 105 43 C 105 40 109 41 111 45 L 108 54 M 116 71 C 121 65 123 62 122 55 C 122 50 118 47 117 44 C 115 42 113 46 114 49 L 115 54 M 109 52 L 106 40 C 105 36 107 34 111 34 L 117 34 C 120 34 120 38 119 42 L 115 50"]
    ],
    1: [
      [
        "M 98 21 C 95 16 88 17 84 20 C 80 20 79 24 80 27 C 74 29 73 33 75 38 C 67 39 65 46 71 48 C 65 50 67 57 73 57 C 76 61 82 58 85 56 C 92 57 98 53 103 45 C 107 46 111 42 111 39 C 116 40 119 35 115 31 C 114 25 108 20 103 21 C 101 20 99 21 98 21",
        "M 110 40 C 112 45 112 49 113 53 L 110 54 C 110 59 106 63 102 65 C 98 67 95 66 93 63 L 92 68 C 94 70 99 70 102 71 C 102 75 95 76 91 75 C 85 74 82 69 83 65 L 85 57",
        "M 82 27 Q 84 23 88 25 M 91 32 Q 94 31 96 34 M 104 29 Q 108 28 108 32 M 84 40 Q 82 44 87 45 M 76 49 Q 77 53 81 52 M 101 46 L 102 47 M 101 56 Q 105 59 107 55"
      ],
      [
        "M 83 66 C 72 66 63 70 58 79 C 55 86 54 95 52 105 C 50 115 48 129 54 138 L 79 124 M 54 130 L 67 125 M 77 85 L 81 99 M 79 100 L 96 83 L 107 92 C 97 104 90 121 82 122 C 71 124 64 112 60 103",
        "M 97 84 C 99 80 101 76 104 73 C 107 68 110 68 112 71 C 110 75 107 77 106 80 M 107 91 C 105 88 105 86 109 84 L 112 83 L 118 87 M 110 92 L 113 111 M 115 82 L 122 87 C 124 91 122 96 121 101 M 120 96 L 122 88 L 134 85 C 139 96 141 109 133 115",
        "M 55 137 C 52 145 56 152 62 153 C 72 154 81 152 88 145 C 98 136 111 133 119 138 C 127 144 131 153 128 167 L 118 198 C 104 202 87 204 74 202 L 89 161 L 79 153 M 128 164 C 132 168 136 169 139 168 L 151 145 L 155 126 C 144 119 137 117 129 113 L 116 111 L 97 111 C 87 118 80 121 74 124 M 84 151 C 91 148 97 142 102 139",
        "M 153 135 C 161 135 168 133 174 131 C 184 129 188 132 188 138 C 185 147 172 151 159 150 L 148 149 M 151 144 L 170 143 C 179 141 183 137 184 133 M 156 139 L 158 134 M 161 139 L 163 134 M 166 139 L 168 133 M 171 139 L 173 133",
        "M 80 204 L 76 213 L 77 220 C 91 224 109 228 123 225 C 126 223 127 216 123 213 C 117 208 108 207 101 204 L 95 201 M 77 216 C 92 219 109 227 123 221 M 101 207 L 95 212 M 105 207 L 99 214 M 110 209 L 103 215"
      ],
      [
        "M 108 73 C 109 65 114 61 121 61 C 128 60 134 65 135 70 C 130 72 125 72 120 71 L 111 72 M 111 73 C 113 71 117 71 121 73 C 125 74 128 72 133 71 L 134 75 C 133 79 129 83 119 82 L 113 82 M 112 77 Q 125 81 133 76 M 129 73 C 131 68 135 69 137 74 C 140 78 137 83 135 85 L 132 87 M 118 73 Q 121 75 120 77",
        "M 24 129 C 25 125 36 124 40 126 L 42 129 L 40 151 C 37 155 31 155 28 153 L 24 130 M 25 133 L 41 133 M 33 124 L 33 117 Q 35 111 36 118 L 36 124 M 26 136 L 39 136",
        "M 11 154 L 59 153 M 147 152 L 209 149"
      ]
    ],
    3: [
      [
        "M 120 25 C 116 20 112 20 108 23 C 102 22 98 25 100 30 C 93 31 92 36 94 38 C 88 38 86 45 91 49 C 89 52 92 58 98 57 C 104 58 108 54 109 52 C 114 51 118 46 118 43 C 123 44 129 43 132 40 C 136 39 133 34 129 33 C 132 26 125 22 120 25",
        "M 127 43 L 129 51 C 130 53 129 55 127 55 C 127 60 123 63 119 64 C 116 65 111 63 109 61 L 109 69 Q 106 74 101 68 L 102 57 M 116 49 L 118 50 M 123 51 L 124 52 M 119 58 Q 122 60 123 57 M 110 25 Q 115 23 117 28 M 104 33 Q 109 31 111 36 M 120 33 Q 125 30 127 35 M 98 41 Q 95 45 99 46",
        "M 99 64 Q 104 74 113 70"
      ],
      [
        "M 98 63 C 89 63 84 67 79 77 C 75 87 69 107 65 130 L 82 134 L 91 104 L 97 83 M 69 129 L 66 139 L 78 142 L 81 134 M 85 126 C 97 131 112 129 125 128 L 121 84 C 121 95 124 114 132 115 C 139 114 143 102 145 86 L 134 81 L 128 96 M 113 67 C 121 68 126 73 129 86",
        "M 83 128 C 79 149 73 173 60 205 C 71 211 81 212 90 209 L 105 168 M 95 147 C 102 161 105 171 108 183 L 120 209 C 131 207 142 199 149 193 L 125 128",
        "M 64 210 L 60 219 L 61 221 C 73 225 87 230 97 228 C 101 224 99 220 96 217 C 88 213 84 213 82 210 M 61 219 C 71 221 84 228 96 225 M 80 216 L 84 213 M 84 219 L 88 216 M 126 207 L 130 218 L 132 221 C 145 216 159 209 163 203 C 168 197 162 194 156 196 L 146 199 M 130 217 L 160 204 M 140 207 L 143 201 M 145 206 L 148 200 M 150 204 L 153 199"
      ],
      [
        "M 135 82 L 136 77 L 134 73 L 134 67 C 131 66 132 62 136 62 L 146 61 Q 151 63 148 66 L 149 74 L 144 78 L 143 84 M 135 69 L 148 68 M 138 70 L 138 74 L 145 74 M 134 61 C 134 57 149 56 150 61 C 150 64 135 64 134 61",
        "M 67 139 C 67 143 65 145 68 146 C 72 148 78 145 78 141 M 65 143 C 59 145 58 154 56 160 M 70 146 C 65 150 64 158 63 162 M 75 144 C 78 148 78 153 77 159 M 49 154 L 78 162 L 65 202 L 39 192 L 49 154"
      ]
    ],
    4: [
      [
        "M 64 36 C 60 35 56 38 54 41 C 48 39 44 43 45 48 C 43 49 42 53 45 56 C 39 59 38 65 43 68 C 43 72 46 73 49 72 C 49 78 55 80 60 77 C 65 83 73 79 75 74 C 81 75 83 70 82 66 C 88 65 90 61 87 59 C 94 60 96 55 92 52 C 94 46 89 42 86 44 C 85 37 81 36 77 38 C 74 35 70 34 67 38 L 64 36",
        "M 87 60 C 88 66 87 70 88 73 L 85 75 C 85 80 81 83 78 85 C 75 86 70 84 68 81 L 68 87 L 74 91 M 59 79 L 56 88 C 52 90 45 92 42 97 M 60 49 Q 63 44 68 48 M 72 45 Q 77 43 79 47 M 47 62 Q 50 59 52 61 M 57 58 Q 55 63 59 63 M 80 67 L 81 68 M 77 76 Q 80 79 83 76"
      ],
      [
        "M 73 89 C 86 91 90 97 92 108 C 95 121 96 134 98 148 L 102 157 C 97 162 90 165 84 161 C 79 156 76 148 75 140 L 71 114 M 90 109 C 90 122 92 137 97 150 M 76 89 C 68 92 59 97 56 108 M 57 92 C 50 91 44 95 40 102 L 38 108 M 67 89 L 63 94",
        "M 77 158 C 75 170 64 175 55 178 C 48 180 41 181 38 177 L 40 183 C 48 188 65 183 75 180 L 84 169 M 86 161 L 91 170 C 94 176 98 172 99 165 L 101 159",
        "M 40 182 L 40 215 C 56 218 78 219 96 214 L 96 173 L 94 170 M 57 195 L 62 200 L 62 217"
      ],
      [
        "M 46 107 C 58 105 68 111 70 123 L 69 157 C 68 170 64 176 55 179 C 44 183 28 180 22 175 C 17 170 15 161 17 147 L 20 132 C 24 119 33 111 40 108",
        "M 44 106 C 42 100 45 97 50 97 C 55 96 58 102 58 106 M 63 113 C 56 121 50 133 49 148 C 48 160 50 168 54 175 M 21 142 L 45 146 M 28 157 L 31 157 L 31 160 L 28 160",
        "M 119 30 L 201 30 L 201 142 L 119 142 Z M 125 35 L 126 36",
        "M 132 59 L 132 46 Q 132 42 135 42 Q 139 42 139 46 L 139 59 M 132 51 L 139 51 M 143 59 L 143 42 L 147 42 Q 151 42 150 47 Q 150 51 143 51 M 146 51 L 151 59 M 160 43 Q 155 41 154 47 L 154 55 Q 154 60 158 59 Q 163 59 163 55 L 163 47 Q 163 44 160 43 M 167 59 L 167 42 L 172 50 L 177 42 L 177 59 M 181 59 L 181 46 Q 181 42 185 42 Q 189 42 189 46 L 189 59 M 181 51 L 189 51",
        "M 132 70 L 159 70 M 171 70 L 188 70 M 132 79 L 159 79 M 171 79 L 188 79 M 132 88 L 159 88 M 171 88 L 188 88 M 132 97 L 159 97 M 171 97 L 188 97 M 132 107 L 159 107 M 171 107 L 188 107 M 132 118 L 159 118 M 171 118 L 188 118 M 132 128 L 159 128 M 171 128 L 188 128"
      ]
    ],
    5: [
      [
        "M 107 59 C 100 60 99 55 104 51 C 106 46 110 43 118 42 C 119 38 126 38 130 42 C 136 41 142 46 141 50 C 144 52 147 57 144 59 C 150 62 147 68 143 68 C 142 74 136 75 133 72 C 130 78 124 78 122 73 C 119 74 116 69 119 64 C 116 65 113 61 114 58 C 111 61 108 61 107 59",
        "M 107 59 L 107 70 C 106 75 108 80 112 82 Q 117 85 121 80 L 121 88 Q 126 92 133 87 L 134 78 M 119 45 Q 124 43 126 47 M 129 54 Q 133 51 137 54 M 135 62 Q 140 60 140 64 M 113 68 L 114 69 M 111 77 Q 115 79 117 76",
        "M 117 85 Q 126 97 136 86"
      ],
      [
        "M 118 86 C 107 87 102 96 97 109 L 92 102 L 82 106 L 84 122 C 91 127 97 121 100 116 M 136 85 C 145 87 152 96 155 109 C 158 127 155 147 150 155 C 145 160 139 157 132 154 M 111 101 L 108 116 M 139 104 L 136 126 M 141 129 L 121 122 C 117 120 114 126 114 131 C 122 137 131 141 140 144 C 147 147 153 147 154 141",
        "M 116 122 C 114 117 108 115 104 116 C 100 117 99 121 102 124 C 104 126 108 125 110 128 L 115 130 M 101 119 L 108 120 M 101 122 L 107 123 M 111 116 L 110 114 Q 108 113 107 117",
        "M 80 122 C 65 119 54 123 45 134 C 37 144 36 153 30 166 L 52 189 L 63 172 M 63 172 L 60 207 C 72 213 86 217 96 217 L 95 166 C 108 167 132 165 142 158 C 144 153 139 149 131 143 L 111 134 L 94 126 M 61 174 C 67 164 72 144 82 145 C 94 146 102 157 114 162",
        "M 32 172 L 20 176 L 11 177 C 7 178 7 183 10 186 C 21 192 38 198 46 198 L 53 187 M 11 183 C 22 186 40 195 48 194 M 24 181 L 19 177 M 30 183 L 25 178 M 35 184 L 31 179 M 40 186 L 36 179",
        "M 68 211 L 62 217 L 54 219 C 49 222 51 225 56 226 C 70 226 82 228 89 225 L 90 217 M 54 223 C 66 224 81 225 88 222 M 70 215 L 66 218 M 74 217 L 71 220 M 77 218 L 75 221"
      ],
      [
        "M 82 106 L 82 101 C 79 100 78 97 79 93 L 79 88 M 92 103 L 92 99 C 97 98 98 93 95 91 L 94 88 M 80 88 L 94 88 L 92 99 L 81 99 Z M 79 88 C 77 84 80 80 87 80 Q 96 80 95 85 L 94 88 M 81 91 L 92 91 M 84 92 L 84 96",
        "M 96 164 L 180 164 M 98 173 L 176 173 M 156 176 L 159 208 M 165 176 L 168 198"
      ]
    ]
  };

  function traceData(definition) {
    const marks = definition.match(/[MLCQ]|-?\d+(?:\.\d+)?/g);
    const lines = [];
    let point;
    let active;
    let index = 0;
    const n = () => Number(marks[index++]);
    while (index < marks.length) {
      const command = marks[index++];
      if (command === "M") {
        point = [n(), n()];
        active = [point];
        lines.push(active);
      } else if (command === "L") {
        point = [n(), n()];
        active.push(point);
      } else {
        const first = [n(), n()];
        const second = [n(), n()];
        const end = command === "C" ? [n(), n()] : second;
        for (let k = 1; k <= 16; k++) {
          const t = k / 16;
          const a = 1 - t;
          active.push(point.map((v, axis) => command === "C"
            ? a * a * a * v + 3 * a * a * t * first[axis] + 3 * a * t * t * second[axis] + t * t * t * end[axis]
            : a * a * v + 2 * a * t * first[axis] + t * t * end[axis]));
        }
        point = end;
      }
    }

    let length = 0;
    const stretches = lines.map(line => line.slice(1).map((to, index) => {
      const from = line[index];
      const span = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const start = length;
      length += span;
      return { from, to, span, start };
    }));
    return { stretches, length };
  }

  const strokes = Object.fromEntries(Object.entries(artwork).map(([key, groups]) => [key, groups.map(group => group.map(traceData))]));

  function inkPath(context, path, available) {
    context.beginPath();
    let nib;
    for (const line of path.stretches) {
      if (line[0].start >= available) break;
      context.moveTo(...line[0].from);
      for (const mark of line) {
        if (mark.start >= available) break;
        const fill = clamp((available - mark.start) / mark.span);
        nib = {
          x: mark.from[0] + (mark.to[0] - mark.from[0]) * fill,
          y: mark.from[1] + (mark.to[1] - mark.from[1]) * fill,
          direction: Math.atan2(mark.to[1] - mark.from[1], mark.to[0] - mark.from[0])
        };
        context.lineTo(nib.x, nib.y);
        if (fill < 1) break;
      }
    }
    context.stroke();
    return nib;
  }

  function pencil(context, nib) {
    context.save();
    context.translate(nib.x, nib.y);
    context.rotate(nib.direction + Math.PI * .94);
    context.fillStyle = "#f7efd5";
    context.strokeStyle = "#272824";
    context.lineWidth = .58;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(3.6, -1.28);
    context.lineTo(3.6, 1.28);
    context.closePath();
    context.fill();
    context.stroke();
    context.fillStyle = "#d7a140";
    context.fillRect(3.6, -1.23, 8.8, 2.46);
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(1.5, -.53);
    context.lineTo(1.5, .53);
    context.closePath();
    context.fillStyle = "#272824";
    context.fill();
    context.restore();
  }

  function outline(context, index, lead) {
    context.setTransform(context.__k || 2, 0, 0, context.__k || 2, 0, 0);
    context.clearRect(0, 0, 220, 240);
    const ink = Math.max(.023, lead);
    context.strokeStyle = "#292b27";
    context.lineWidth = 1.47;
    context.lineCap = "round";
    context.lineJoin = "round";
    const intervals = [[0, .16], [.15, .4], [.39, .56]];
    let nib;
    strokes[index].forEach((group, i) => {
      const [start, end] = intervals[i];
      const elapsed = clamp((ink - start) / (end - start));
      let available = elapsed * group.reduce((sum, path) => sum + path.length, 0);
      for (const path of group) {
        if (available <= 0) break;
        nib = inkPath(context, path, Math.min(available, path.length));
        available -= path.length;
      }
    });
    if (lead < .56 && nib) pencil(context, nib);
  }

  function accents(context, index, lead) {
    context.setTransform(context.__k || 2, 0, 0, context.__k || 2, 0, 0);
    context.clearRect(0, 0, 220, 240);
    if (index !== 2 || lead < .72 || lead > .91) return;
    const wave = clamp((lead - .72) / .19);
    const amplitude = Math.sin(wave * Math.PI);
    context.save();
    context.lineCap = "round";
    context.lineWidth = 1.6;
    context.strokeStyle = "#e4a326";
    context.globalAlpha = amplitude * .93;
    const origin = [118, 36];
    for (const angle of [-1.4, -.94, -.48, .02]) {
      const root = 6 + 9 * wave;
      const edge = root + 12 * amplitude;
      context.beginPath();
      context.moveTo(origin[0] + Math.cos(angle) * root, origin[1] + Math.sin(angle) * root);
      context.lineTo(origin[0] + Math.cos(angle) * edge, origin[1] + Math.sin(angle) * edge);
      context.stroke();
    }
    context.restore();
  }

  window.PoseInk = { outline, accents };
})();
